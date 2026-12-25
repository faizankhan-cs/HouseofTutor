// [FRIEND-B7]
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

public sealed class AssessmentTopic
{
    public int AssessmentId { get; set; }
    public int TopicId { get; set; }
    public Assessment Assessment { get; set; } = null!;
}
