// [MARYAM-M1: Parent] a child's make-up classes
import React, { useEffect, useState } from "react";
import api from "./friendApi";

function ChildMakeUps({ studentId }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get(`/Parent/child-makeups/${studentId}`)
      .then((res) => setRows(res.data))
      .catch((error) => console.error("Make-up classes error:", error));
  }, [studentId]);

  return (
    <>
      <h3 className="tsp-section">Make-up classes</h3>
      {rows.length === 0 ? (
        <p className="tas2-muted">No make-up classes yet.</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Course</th>
                <th className="tdc-col-left">Tutor</th>
                <th className="tdc-col-left">Topics</th>
                <th>Room</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.requestId}>
                  <td className="tdc-nowrap">{r.date} <span className="tas2-muted">{r.day}</span></td>
                  <td className="tdc-nowrap">{r.time}</td>
                  <td>{r.courseTitle}</td>
                  <td className="tdc-col-left">{r.tutor}</td>
                  <td className="tdc-col-left">{r.topics || "—"}</td>
                  <td>{r.room || "—"}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default ChildMakeUps;
