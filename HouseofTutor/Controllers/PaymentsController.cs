using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B3: Payments] tutor payment account, payment with proof, verify / reject
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentsController : ControllerBase
    {
        private readonly HouseofTutorContext db;
        private readonly IWebHostEnvironment env;
        private readonly NotificationService notifications;

        public PaymentsController(HouseofTutorContext _db, IWebHostEnvironment _env, NotificationService _notifications)
        {
            db = _db;
            env = _env;
            notifications = _notifications;
        }

        private int UserId => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;

        private Task<Tutor?> MyTutor() => db.Tutors.FirstOrDefaultAsync(t => t.UserId == UserId);

        private IActionResult Message(int code, string message) => StatusCode(code, new { message });

        // ---------- tutor: receiving account ----------

        public class AccountDto
        {
            public string? BankName { get; set; }
            public string? AccountHolderName { get; set; }
            public string? AccountNumber { get; set; }
            public string? AccountType { get; set; } // Bank or MobileWallet
        }

        private static string? Check(AccountDto d)
        {
            if (string.IsNullOrWhiteSpace(d.BankName) || d.BankName.Trim().Length > 100) return "Bank name is required (max 100 characters).";
            if (string.IsNullOrWhiteSpace(d.AccountHolderName) || d.AccountHolderName.Trim().Length > 150) return "Account holder name is required (max 150 characters).";
            if (string.IsNullOrWhiteSpace(d.AccountNumber) || d.AccountNumber.Trim().Length > 50) return "Account number is required (max 50 characters).";
            if (d.AccountType is not (null or "" or "Bank" or "MobileWallet")) return "Account type must be Bank or MobileWallet.";
            return null;
        }

        [HttpGet("account")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> Account()
        {
            var tutor = await MyTutor();
            if (tutor == null) return Message(404, "Tutor not found");
            var account = await db.TutorPaymentAccounts.AsNoTracking().FirstOrDefaultAsync(a => a.TutorId == tutor.TutorId && a.IsActive);
            return Ok(new { account });
        }

        [HttpPut("account")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> SaveAccount([FromBody] AccountDto dto)
        {
            var error = Check(dto);
            if (error != null) return Message(400, error);
            var tutor = await MyTutor();
            if (tutor == null) return Message(404, "Tutor not found");

            var account = await db.TutorPaymentAccounts.FirstOrDefaultAsync(a => a.TutorId == tutor.TutorId && a.IsActive);
            if (account == null)
            {
                account = new TutorPaymentAccount { TutorId = tutor.TutorId, CreatedAt = DateTime.Now };
                db.TutorPaymentAccounts.Add(account);
            }
            else account.UpdatedAt = DateTime.Now;

            account.BankName = dto.BankName!.Trim();
            account.AccountHolderName = dto.AccountHolderName!.Trim();
            account.AccountNumber = dto.AccountNumber!.Trim();
            account.AccountType = string.IsNullOrEmpty(dto.AccountType) ? "Bank" : dto.AccountType;
            await db.SaveChangesAsync();
            return Ok(new { message = "Payment account saved." });
        }

        [HttpDelete("account")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> RemoveAccount()
        {
            var tutor = await MyTutor();
            if (tutor == null) return Message(404, "Tutor not found");
            await db.TutorPaymentAccounts.Where(a => a.TutorId == tutor.TutorId && a.IsActive)
                .ExecuteUpdateAsync(s => s.SetProperty(a => a.IsActive, false).SetProperty(a => a.UpdatedAt, DateTime.Now));
            return Ok(new { message = "Payment account removed." });
        }

        // ---------- student / parent: pay with proof ----------

        // fees this person may pay: own (ByMe) or a child's (ByParent)
        private async Task<IQueryable<StudentCourseFee>> PayableFees()
        {
            if (User.IsInRole("Student"))
                return db.StudentCourseFees.Where(f => db.Students.Any(s => s.StudentId == f.StudentId && s.UserId == UserId && s.FeeResponsibility == "ByMe"));

            var cnic = await db.Users.Where(u => u.UserId == UserId && u.Role == "Parent").Select(u => u.Cnic).FirstOrDefaultAsync();
            return db.StudentCourseFees.Where(f => cnic != null && cnic != ""
                && db.Students.Any(s => s.StudentId == f.StudentId && s.FatherCnic == cnic && s.FeeResponsibility == "ByParent"));
        }

        [HttpGet("fees")]
        [Authorize(Roles = "Student,Parent")]
        public async Task<IActionResult> Fees()
        {
            var fees = await (await PayableFees()).AsNoTracking().Select(f => new
            {
                f.FeeId,
                f.TotalFee,
                Course = f.Course.CourseTitle,
                Tutor = f.Tutor.User.FullName,
                Student = f.Student.User.FullName,
                Paid = f.Payments.Where(p => p.PaymentStatus == "Accepted" || p.TutorStatus == "Received").Sum(p => (decimal?)p.Amount) ?? 0,
                Awaiting = f.Payments.Any(p => p.PaymentStatus == "Pending" && p.TutorStatus == "Pending"),
                Account = db.TutorPaymentAccounts.Where(a => a.TutorId == f.TutorId && a.IsActive)
                    .Select(a => new { a.BankName, a.AccountHolderName, a.AccountNumber, a.AccountType }).FirstOrDefault()
            }).ToListAsync();
            return Ok(new { fees });
        }

        public class SubmitDto
        {
            public int FeeId { get; set; }
            public int? GroupFeeId { get; set; } // [GROUPFEE] instead of FeeId
            public decimal Amount { get; set; }
            public string? TransactionReference { get; set; }
            public IFormFile? Screenshot { get; set; }
        }

        [HttpPost("submit")]
        [Authorize(Roles = "Student,Parent")]
        public async Task<IActionResult> Submit([FromForm] SubmitDto dto)
        {
            // [GROUPFEE] what is owed, to whom, and the earlier payments
            int tutorId;
            decimal total;
            List<Payment> earlier;
            StudentCourseFee? fee = null;
            StudyGroupFee? groupFee = null;
            if (dto.GroupFeeId != null)
            {
                var payer = User.IsInRole("Parent") ? "ByParent" : "ByMe";
                var children = User.IsInRole("Parent") ? await db.ChildIds(UserId) : new List<int>();
                groupFee = await db.StudyGroupFees.FirstOrDefaultAsync(f => f.GroupFeeId == dto.GroupFeeId &&
                    db.Students.Any(s => s.StudentId == f.StudentId && s.FeeResponsibility == payer &&
                        (s.UserId == UserId || children.Contains(s.StudentId))));
                if (groupFee == null) return Message(404, "Fee not found");
                (tutorId, total) = (groupFee.TutorId, groupFee.Amount);
                earlier = await db.Payments.Where(p => p.GroupFeeId == groupFee.GroupFeeId).ToListAsync();
            }
            else
            {
                fee = await (await PayableFees()).Include(f => f.Payments).FirstOrDefaultAsync(f => f.FeeId == dto.FeeId);
                if (fee == null) return Message(404, "Fee not found");
                (tutorId, total) = (fee.TutorId, fee.TotalFee);
                earlier = fee.Payments.ToList();
            }

            var paid = earlier.Where(p => p.PaymentStatus == "Accepted" || p.TutorStatus == "Received").Sum(p => p.Amount ?? 0);
            var remaining = total - paid;
            if (dto.Amount <= 0 || decimal.Round(dto.Amount, 2) != dto.Amount) return Message(400, "Enter a valid amount (at most two decimals).");
            if (dto.Amount > remaining) return Message(400, "Amount exceeds the remaining balance.");
            if (earlier.Any(p => p.PaymentStatus == "Pending" && p.TutorStatus == "Pending"))
                return Message(409, "A payment for this course is already awaiting tutor verification.");
            if (dto.TransactionReference?.Trim().Length > 100) return Message(400, "Transaction reference is too long.");

            var file = dto.Screenshot;
            if (file == null || file.Length == 0) return Message(400, "A payment screenshot is required.");
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp") || file.Length > 5 * 1024 * 1024)
                return Message(400, "The screenshot must be a JPG, PNG or WEBP of at most 5 MB.");

            var folder = Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "uploads", "payment-proofs");
            Directory.CreateDirectory(folder);
            var name = $"{(groupFee != null ? "group" + groupFee.GroupFeeId : fee!.FeeId.ToString())}_{Guid.NewGuid():N}{ext}";
            await using (var stream = System.IO.File.Create(Path.Combine(folder, name)))
                await file.CopyToAsync(stream);

            var account = await db.TutorPaymentAccounts.AsNoTracking().FirstOrDefaultAsync(a => a.TutorId == tutorId && a.IsActive);
            var payment = new Payment
            {
                FeeId = fee?.FeeId,
                GroupFeeId = groupFee?.GroupFeeId,
                Amount = dto.Amount,
                PaymentType = dto.Amount == remaining ? "Full" : "Partial",
                PaymentDate = DateTime.Now,
                ParentStatus = "Sent",
                TutorStatus = "Pending",
                PaymentStatus = "Pending",
                SubmittedByUserId = UserId,
                TransactionReference = string.IsNullOrWhiteSpace(dto.TransactionReference) ? null : dto.TransactionReference.Trim(),
                PaymentProofPath = $"/uploads/payment-proofs/{name}",
                AccountId = account?.AccountId,
                PaidToBankName = account?.BankName,
                PaidToAccountHolder = account?.AccountHolderName,
                PaidToAccountNumber = account?.AccountNumber
            };
            db.Payments.Add(payment);
            await db.SaveChangesAsync();
            await notifications.PaymentAsync(payment.PaymentId, "Recorded");
            return Ok(new { message = "Payment sent for verification." });
        }

        // ---------- tutor: list and decide ----------

        [HttpGet("tutor-list")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> TutorList()
        {
            var tutor = await MyTutor();
            if (tutor == null) return Message(404, "Tutor not found");
            var payments = await db.Payments.AsNoTracking()
                .Where(p => (p.Fee != null && p.Fee.TutorId == tutor.TutorId) ||
                    db.StudyGroupFees.Any(f => f.GroupFeeId == p.GroupFeeId && f.TutorId == tutor.TutorId))
                .OrderByDescending(p => p.PaymentDate)
                .Select(p => new
                {
                    p.PaymentId,
                    p.GroupFeeId,
                    Student = p.Fee != null ? p.Fee.Student.User.FullName
                        : db.StudyGroupFees.Where(f => f.GroupFeeId == p.GroupFeeId).Join(db.Students, f => f.StudentId, s => s.StudentId, (f, s) => s.User!.FullName).FirstOrDefault(),
                    Course = p.Fee != null ? p.Fee.Course.CourseTitle
                        : db.StudyGroupFees.Where(f => f.GroupFeeId == p.GroupFeeId).Join(db.Courses, f => f.CourseId, c => c.CourseId, (f, c) => c.CourseTitle).FirstOrDefault(),
                    p.Amount, p.PaymentType, p.PaymentDate, p.TransactionReference, p.PaymentProofPath,
                    p.PaidToBankName, p.RejectionReason,
                    Status = p.PaymentStatus == "Accepted" || p.TutorStatus == "Received" ? "Accepted"
                        : p.PaymentStatus == "Rejected" || p.TutorStatus == "NotReceived" ? "Rejected" : "Pending"
                }).ToListAsync();
            return Ok(new { payments });
        }

        public class RejectDto { public string? Reason { get; set; } }

        [HttpPut("{paymentId:int}/verify")]
        [Authorize(Roles = "Tutor")]
        public Task<IActionResult> Verify(int paymentId) => Decide(paymentId, true, null);

        [HttpPut("{paymentId:int}/reject")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> Reject(int paymentId, [FromBody] RejectDto dto)
        {
            var reason = dto.Reason?.Trim();
            if (string.IsNullOrEmpty(reason) || reason.Length > 500) return Message(400, "A rejection reason is required (max 500 characters).");
            return await Decide(paymentId, false, reason);
        }

        private async Task<IActionResult> Decide(int paymentId, bool accepted, string? reason)
        {
            var tutor = await MyTutor();
            if (tutor == null) return Message(404, "Tutor not found");
            var payment = await db.Payments.Include(p => p.Fee).FirstOrDefaultAsync(p => p.PaymentId == paymentId);
            var owner = payment?.Fee?.TutorId ?? await db.StudyGroupFees.Where(f => payment != null && f.GroupFeeId == payment.GroupFeeId)
                .Select(f => (int?)f.TutorId).FirstOrDefaultAsync();
            if (payment == null || owner != tutor.TutorId) return Message(404, "Payment not found for your courses.");
            if (payment.SubmittedByUserId == UserId) return Message(400, "You cannot verify a payment you submitted yourself.");
            if (EarningsCalculator.PaymentState(payment.PaymentStatus, payment.TutorStatus) != EarningsCalculator.Processing)
                return Message(409, "This payment has already been reviewed.");

            payment.PaymentStatus = accepted ? "Accepted" : "Rejected";
            payment.TutorStatus = accepted ? "Received" : "NotReceived";
            if (accepted) payment.ParentStatus = "Paid";
            payment.RejectionReason = reason;
            payment.ReviewedAt = DateTime.UtcNow;
            payment.ReviewedByTutorId = tutor.TutorId;
            await db.SaveChangesAsync();
            await notifications.PaymentAsync(payment.PaymentId, accepted ? "Confirmed" : "Rejected", accepted ? "the tutor" : reason);
            return Ok(new { message = accepted ? "Payment verified." : "Payment rejected." });
        }
    }
}
