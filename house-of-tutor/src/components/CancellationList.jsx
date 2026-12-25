// [FRIEND-B4] class cancellation requests; the tutor approves or rejects them
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function CancellationList({ role, refresh }) {
  const [rows, setRows] = useState([]);
  const tutor = role === "tutor";

  const load = useCallback(() => {
    api.get(`/ClassCancellation/${role}`)
      .then((res) => setRows(res.data))
      .catch((error) => console.error("Cancellation list error:", error));
  }, [role]);

  useEffect(() => {
    load();
  }, [load, refresh]);

  const decide = async (row, decision) => {
    const response = window.prompt(`${decision === "Approved" ? "Approve" : "Reject"} this cancellation. Note to the student (optional):`);
    if (response === null) return;
    try {
      const res = await api.put(`/ClassCancellation/${row.cancellationId}/decision`, { decision, response });
      alert(res.data.message);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to save the decision."));
    }
  };

  if (!tutor && rows.length === 0) return null;
  // pending requests first; the server already sends newest first
  const sorted = [...rows].sort((a, b) => (b.status === "Pending") - (a.status === "Pending"));
  return (
    <div className="bku-section">
      <div className="bku-section-head"><h3 className="bku-section-title">Class cancellation requests</h3></div>
      {rows.length === 0 ? <p className="no-data">No requests.</p> : (
      <div className="tdc-table-wrap bku-wrap">
        <table className="tdc-table">
          <thead>
            <tr><th>{tutor ? "Student" : "Tutor"}</th><th>Subject</th><th>Class type</th><th>Day</th><th>Date</th><th>Time</th><th>Reason</th><th>Late fee</th><th>Status</th>{tutor && <th>Action</th>}</tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.cancellationId}>
                <td>{tutor ? r.studentName : r.tutorName}</td>
                <td>{r.courseName}</td>
                <td className="tdc-nowrap">{r.classType}</td>
                <td>{r.dayName || "—"}</td>
                <td className="tdc-nowrap">{r.classDate || "—"}</td>
                <td className="tdc-nowrap">{r.time || "—"}</td>
                <td>{r.reason}</td>
                <td className="tdc-nowrap">{r.cancellationFee > 0 ? `${r.currency} ${r.cancellationFee}` : "—"}</td>
                <td>{r.status}{r.tutorResponse ? ` · ${r.tutorResponse}` : ""}</td>
                {tutor && (
                  <td className="tdc-nowrap">
                    {r.status === "Pending" && (
                      <div className="tdc-actions">
                        <button className="tdc-btn tdc-btn-primary" onClick={() => decide(r, "Approved")}>Approve</button>
                        <button className="tdc-btn tdc-btn-danger" onClick={() => decide(r, "Rejected")}>Reject</button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

export default CancellationList;
