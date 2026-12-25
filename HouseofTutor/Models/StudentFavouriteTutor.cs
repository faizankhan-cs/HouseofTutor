namespace HouseofTutor.Models;

// [FRIEND-B1: Favourite tutors]
public class StudentFavouriteTutor
{
    public int FavouriteId { get; set; }
    public int StudentId { get; set; }
    public int TutorId { get; set; }
    public DateTime CreatedDate { get; set; }
}
