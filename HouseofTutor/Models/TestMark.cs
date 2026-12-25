namespace HouseofTutor.Models;

// [TASK-17: Test marks] DB table Test_Mark
public partial class TestMark
{
    public int TestMarkId { get; set; }
    public int TutorId { get; set; }
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public string Title { get; set; } = "";
    public string? Topic { get; set; }
    public decimal Obtained { get; set; }
    public decimal Total { get; set; }
    public DateOnly TestDate { get; set; }
    public DateTime CreatedDate { get; set; }
}
