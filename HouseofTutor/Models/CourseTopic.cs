using System;
using System.Collections.Generic;

namespace HouseofTutor.Models;

// [TASK-11: Course topics] START (DB table Course_Topic)
// A topic (e.g. T1, T2, T3) that the admin defines for a course; tutors pick it when marking attendance.
public partial class CourseTopic
{
    public int TopicId { get; set; }

    public int CourseId { get; set; }

    public string Title { get; set; } = null!;

    public int SortOrder { get; set; }

    public DateTime CreatedDate { get; set; }

    public bool IsActive { get; set; } = true; // [MESAM] a used topic is switched off, not deleted
}
// [TASK-11] END