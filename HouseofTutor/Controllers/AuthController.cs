using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace HouseofTutor.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly HouseofTutorContext db;
        private readonly GeoService _geoService;
        private readonly IConfiguration _configuration;

        public AuthController(HouseofTutorContext _db, IConfiguration configuration, GeoService geoService)
        {
            db = _db;
            _configuration = configuration;
            _geoService = geoService;
        }

        // ================= REGISTER =================
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDTO dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Invalid data" });

            dto.email = dto.email?.Trim().ToLower();

            if (await db.Users.AnyAsync(u => u.Email == dto.email))
            {
                return BadRequest(new { message = "Email already exists" });
            }

            if (dto.role != "Student" && dto.role != "Tutor")
            {
                return BadRequest(new { message = "Invalid role" });
            }

            var user = new User
            {
                FullName = dto.fullName,
                Email = dto.email,
                Phone = dto.phone,
                Cnic = dto.cnic,
                Password = dto.password,
                Role = dto.role
            };

            db.Users.Add(user);
            await db.SaveChangesAsync();

            // ================= ROLE TABLE INSERT =================
            if (dto.role == "Student")
            {
                var student = new Student
                {
                    UserId = user.UserId,
                    Location = null
                };

                db.Students.Add(student);
            }
            else if (dto.role == "Tutor")
            {
                var tutor = new Tutor
                {
                    UserId = user.UserId,
                    Qualification = dto.qualification,
                    Experience = dto.experience ?? 0,
                    Radius = dto.radius ?? 0,
                    Location = null,
                    Status = "Active"
                };

                db.Tutors.Add(tutor);
            }

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "User registered successfully",
                userId = user.UserId
            });
        }

        // ================= LOGIN =================
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDTO dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { message = "Email and password required" });

            var email = dto.Email.Trim().ToLower();
            var password = dto.Password.Trim();

            var user = await db.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

            if (user == null)
                return Unauthorized(new { message = "Invalid email" });
            if (user.Password.Trim() != password)
                return Unauthorized(new { message = "Invalid password" });

            var token = GenerateJwtToken(
                user.UserId.ToString(),
                user.Role,
                user.FullName,
                user.Email
            );

            object? roleData = null;

            if (user.Role == "Tutor")
            {
                roleData = await db.Tutors
                    .Where(x => x.UserId == user.UserId)
                    .Select(x => new
                    {
                        qualification = x.Qualification,
                        experience = x.Experience,
                        location = x.Location,
                        radius = x.Radius,
                        status = x.Status
                    })
                    .FirstOrDefaultAsync();
            }
            else if (user.Role == "Student")
            {
                roleData = await db.Students
                    .Where(x => x.UserId == user.UserId)
                    .Select(x => new
                    {
                        location = x.Location
                    })
                    .FirstOrDefaultAsync();
            }

            return Ok(new
            {
                token,
                userId = user.UserId,
                role = user.Role,
                fullName = user.FullName,
                email = user.Email,
                phone = user.Phone,
                roleData,
                message = "Login successful"
            });
        }



        // ================= UPDATE LOCATION =================
        [HttpPost("update-location")]
        public async Task<IActionResult> UpdateLocation([FromBody] UpdateLocationDTO dto)
        {
            try
            {
                // ✅ Validate input
                if (dto == null)
                    return BadRequest(new { message = "Invalid data" });

                if (dto.Latitude == 0 || dto.Longitude == 0)
                    return BadRequest(new { message = "Invalid coordinates" });

                // ✅ Check user
                var user = await db.Users.FindAsync(dto.UserId);
                if (user == null)
                    return NotFound(new { message = "User not found" });

                // ✅ Get address from OSM (Nominatim)
                var address = await _geoService.GetAddressAsync(dto.Latitude, dto.Longitude);

                // 🔥 Debug log (VERY IMPORTANT)
                Console.WriteLine($"Lat: {dto.Latitude}, Lng: {dto.Longitude}");
                Console.WriteLine($"Address from OSM: {address}");

                // ✅ Fallback if OSM fails
                if (string.IsNullOrWhiteSpace(address))
                {
                    address = "Unknown location";
                }

                // ✅ Normalize role
                var role = user.Role?.Trim().ToLower();

                if (role == "student")
                {
                    var student = await db.Students
                        .FirstOrDefaultAsync(s => s.UserId == user.UserId);

                    if (student == null)
                        return NotFound(new { message = "Student not found" });

                    student.Location = address;
                    student.Latitude = dto.Latitude;
                    student.Longitude = dto.Longitude;
                }
                else if (role == "tutor")
                {
                    var tutor = await db.Tutors
                        .FirstOrDefaultAsync(t => t.UserId == user.UserId);

                    if (tutor == null)
                        return NotFound(new { message = "Tutor not found" });

                    tutor.Location = address;
                    tutor.Latitude = dto.Latitude;
                    tutor.Longitude = dto.Longitude;
                }
                else
                {
                    return BadRequest(new { message = "Invalid user role" });
                }

                await db.SaveChangesAsync();

                return Ok(new
                {
                    message = "Location updated successfully",
                    address = address,
                    latitude = dto.Latitude,
                    longitude = dto.Longitude
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine("❌ ERROR: " + ex.Message);

                return StatusCode(500, new
                {
                    message = "Internal server error",
                    error = ex.Message
                });
            }
        }

        // ================= JWT =================
        private string GenerateJwtToken(string userId, string role, string fullName, string email)
        {
            var keyString = _configuration["Jwt:Key"];

            if (string.IsNullOrEmpty(keyString))
                throw new Exception("JWT Key is NULL");

            if (keyString.Length < 32)
                throw new Exception("JWT Key too short (must be 32+ chars)");

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
        // 🔥 IMPORTANT FIX
        new Claim(ClaimTypes.NameIdentifier, userId),  // ✅ THIS FIXES YOUR ISSUE

        new Claim(ClaimTypes.Role, role),
        new Claim(ClaimTypes.Name, fullName),
        new Claim(ClaimTypes.Email, email),

        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
    };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        //private string GenerateJwtToken(string userId, string role, string fullName, string email)
        //{
        //    var jwtSettings = _configuration.GetSection("Jwt");

        //    var keyString = jwtSettings["Key"];
        //    if (string.IsNullOrEmpty(keyString))
        //        throw new Exception("JWT Key missing in appsettings.json");

        //    var key = new SymmetricSecurityKey(
        //        Encoding.UTF8.GetBytes(keyString)
        //    );

        //    var creds = new SigningCredentials(
        //        key,
        //        SecurityAlgorithms.HmacSha256
        //    );

        //    var claims = new[]
        //    {
        //        new Claim(JwtRegisteredClaimNames.Sub, userId),
        //        new Claim(ClaimTypes.Role, role),
        //        new Claim(ClaimTypes.Name, fullName),
        //        new Claim(JwtRegisteredClaimNames.Email, email),
        //        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        //    };

        //    var token = new JwtSecurityToken(
        //        issuer: jwtSettings["Issuer"],
        //        audience: jwtSettings["Audience"],
        //        claims: claims,
        //        expires: DateTime.UtcNow.AddDays(7),
        //        signingCredentials: creds
        //    );

        //    return new JwtSecurityTokenHandler().WriteToken(token);
        //}
    }

    // ================= DTOs =================
    public class LoginDTO
    {
        public string? Email { get; set; }
        public string? Password { get; set; }
    }

    public class RegisterDTO
    {
        public string fullName { get; set; }
        public string email { get; set; }
        public string phone { get; set; }
        public string cnic { get; set; }
        public string password { get; set; }
        public string role { get; set; }

        // Tutor fields
        public string? qualification { get; set; }
        public int? experience { get; set; }
        public int? radius { get; set; }

        // Location
        public string? location { get; set; }
    }

    public class UpdateLocationDTO
    {
        public int UserId { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }
}