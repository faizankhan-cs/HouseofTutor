// [GROUPFEE]
namespace HouseofTutor.Models;

public class StudyGroupFee
{
    public int GroupFeeId { get; set; }
    public int StudyGroupId { get; set; }
    public int StudentId { get; set; }
    public int TutorId { get; set; }
    public int CourseId { get; set; }
    public decimal Amount { get; set; }
    public int Sessions { get; set; }
    public DateTime CreatedDate { get; set; }
}

public partial class StudyGroupAttendance
{
    public decimal? SessionPrice { get; set; }
    public int? GroupFeeId { get; set; }
}

public partial class Request
{
    public decimal? SessionPrice { get; set; } // only study group classes get one
    public int? GroupFeeId { get; set; }
}

public partial class Payment
{
    public int? GroupFeeId { get; set; } // set instead of FeeId for a group fee
}
