namespace HouseofTutor.Models;

// [TASK-20: Announcements] DB table Announcement
public partial class Announcement
{
    public int AnnouncementId { get; set; }
    public string Title { get; set; } = "";
    public string Message { get; set; } = "";
    public string Audience { get; set; } = "All"; // All / Student / Tutor / Parent
    public DateTime CreatedDate { get; set; }
}
