// [MARYAM-M7] tutor replacement requests as one table, used by all four roles
import React from "react";

const note = (r) =>
  [r.description, r.adminRemarks && `Admin: ${r.adminRemarks}`, r.tutorRejectReason && `Tutor declined: ${r.tutorRejectReason}`]
    .filter(Boolean);

export const statusText = (r) =>
  r.status === "Tutor Assignment Pending"
    ? r.assignedTutorId ? "Waiting for new tutor" : "Choose another tutor"
    : r.status;

function ReplacementTable({ rows, showStudent, actions, empty = "No replacement requests." }) {
  if (!rows.length) return <p className="no-data">{empty}</p>;
  return (
    <div className="tdc-table-wrap bku-wrap">
      <table className="tdc-table">
        <thead>
          <tr>
            <th>Date</th>
            {showStudent && <th className="tdc-col-left">Student</th>}
            <th className="tdc-col-left">Course</th>
            <th className="tdc-col-left">Reason</th>
            <th className="tdc-col-left">Tutor</th>
            <th className="tdc-col-left">Status</th>
            {actions && <th className="tdc-col-left">Action</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.replacementId}>
              <td className="tdc-nowrap">{r.requestDate}</td>
              {showStudent && <td className="tdc-col-left tdc-strong">{r.student}</td>}
              <td className="tdc-col-left tdc-strong">{r.course}</td>
              <td className="tdc-col-left">
                {r.reason}
                {note(r).map((n) => <div key={n} className="tas2-muted">{n}</div>)}
              </td>
              <td className="tdc-col-left">
                <div className="tdc-strong">{r.currentTutor}</div>
                <div className="tas2-muted">
                  {r.assignedTutor ? `New: ${r.assignedTutor}` : r.preferredTutor ? `Preferred: ${r.preferredTutor}` : ""}
                </div>
              </td>
              <td className="tdc-col-left">
                {statusText(r)}
                {r.status === "Completed" && (
                  <div className="tas2-muted">
                    {r.transferDate}: {r.transferredClasses} class(es) moved, {r.completedClasses} held (Rs {r.settledFee}).
                    Rate Rs {r.previousRate} → Rs {r.newRate}
                  </div>
                )}
              </td>
              {actions && <td className="tdc-col-left">{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReplacementTable;
