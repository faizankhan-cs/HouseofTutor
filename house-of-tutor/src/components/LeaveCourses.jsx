// [FRIEND-B4] leave a course; only completed classes are billed
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";
import { confirmDialog } from "./notifier";

function LeaveCourses({ role }) {
  const [data, setData] = useState({ active: [], left: [] });
  const other = role === "tutor" ? "student" : "tutor";
  const otherLabel = role === "tutor" ? "Student" : "Tutor";

  const load = useCallback(() => {
    api.get("/CourseLeave/my-courses")
      .then((res) => setData(res.data))
      .catch((error) => console.error("Leave course error:", error));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const leave = async (row) => {
    if (!await confirmDialog(`Leave ${row.course} with ${row[other]}? Remaining classes are cancelled and only completed classes are billed. This cannot be undone.`)) return;
    try {
      const res = await api.post("/CourseLeave/leave", { requestGroupId: row.requestGroupId });
      alert(`${res.data.message} Payable: Rs. ${res.data.payableAmount}`);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to leave the course."));
    }
  };

  const table = (title, headers, rows) => rows.length > 0 && (
    <div className="bku-section">
      <div className="bku-section-head"><h3 className="bku-section-title">{title}</h3></div>
      <div className="tdc-table-wrap bku-wrap">
        <table className="tdc-table">
          <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    </div>
  );

  return (
    <>
      {table("Leave a course", ["Course", otherLabel, "Completed classes", "Action"],
        data.active.map((r) => (
          <tr key={r.requestGroupId}>
            <td>{r.course}</td>
            <td>{r[other]}</td>
            <td>{r.completedClasses}</td>
            <td><button className="tdc-btn tdc-btn-danger" onClick={() => leave(r)}>Leave course</button></td>
          </tr>
        )))}
      {table("Left courses", ["Course", otherLabel, "Left by", "Classes billed", "Hours", "Payable"],
        data.left.map((r) => (
          <tr key={r.settlementId}>
            <td>{r.course}</td>
            <td>{r[other]}</td>
            <td>{r.leftBy}</td>
            <td>{r.completedClassCount}</td>
            <td>{r.completedHours}</td>
            <td>Rs. {r.payableAmount}</td>
          </tr>
        )))}
    </>
  );
}

export default LeaveCourses;
