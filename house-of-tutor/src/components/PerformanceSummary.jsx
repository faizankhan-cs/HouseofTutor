// [MARYAM-M5] attendance, classes, course grades and tutor notes of a student
import React, { useEffect, useState } from "react";
import api from "./friendApi";
import DataTable from "./DataTable";

function PerformanceSummary({ studentId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/performance/students/${studentId}`)
      .then((res) => setData(res.data))
      .catch((error) => console.error("Performance error:", error));
  }, [studentId]);

  if (!data) return null;
  const attendance = data.attendance;
  const attended = (id) => attendance.byCourse.find((c) => c.courseId === id);

  return (
    <>
      <DataTable title={`Classes and attendance (overall ${attendance.overall.total ? attendance.overall.percent + "%" : "not marked"})`}
        headers={["Subject", "Classes held", "Attendance", "Grade"]}
        rows={data.courses.map((c) => [c.courseTitle, `${c.completed} of ${c.total}`,
          attended(c.courseId)?.total ? `${attended(c.courseId).percent}%` : "-", c.grade || "-"])} />
      <DataTable title="Tutor notes" headers={["Date", "Subject", "Tutor", "Rating", "Comment"]}
        rows={data.notes.map((n) => [n.feedbackDate ? new Date(n.feedbackDate).toLocaleDateString("en-GB") : "-",
          n.courseTitle, n.tutor, n.rating ?? "-", n.comment || "-"])} />
    </>
  );
}

export default PerformanceSummary;
