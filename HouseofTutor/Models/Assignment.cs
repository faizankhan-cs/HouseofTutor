namespace HouseofTutor.Models;

// [TASK-18: Assignments] DB table Assignment (one row per student)
public partial class Assignment
{
    public int AssignmentId { get; set; }
    public int TutorId { get; set; }
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public string Title { get; set; } = "";
    public string? Instructions { get; set; }
    public DateOnly DueDate { get; set; }
    public decimal Total { get; set; }
    public DateTime CreatedDate { get; set; }
    public string? QuestionPath { get; set; }  // optional file attached by the tutor
    public string? QuestionName { get; set; }
    public string? FilePath { get; set; }      // stored name inside App_Data/Assignments
    public string? FileName { get; set; }      // name the student uploaded
    public DateTime? SubmittedDate { get; set; }
    public decimal? Obtained { get; set; }
    public string? Remarks { get; set; }
    public DateTime? CheckedDate { get; set; }
}
