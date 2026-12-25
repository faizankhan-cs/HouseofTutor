// [FRIEND-B6] status history of one complaint
import React, { useState } from "react";
import api, { errorText } from "./friendApi";
import { statusName } from "./complaintStatus"; // [MARYAM-M4]

function ComplaintHistory({ complaint }) {
  const [rows, setRows] = useState(null);

  const open = async () => {
    try {
      const res = await api.get(`/Complaint/${complaint.complaintId}/history`);
      setRows(res.data);
    } catch (error) {
      alert(errorText(error, "Failed to load the history."));
    }
  };

  return (
    <>
      <button className="tdc-btn tdc-btn-outline" onClick={open}>History</button>
      {rows && (
        <div className="td-modal-overlay" onClick={() => setRows(null)}>
          <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">{complaint.subject}</h3>
            <p>{complaint.message}</p>
            {rows.length === 0 ? (
              <p className="tas2-muted">No history was recorded for this complaint.</p>
            ) : (
              <table className="tdc-table">
                <thead><tr><th>When</th><th>Status</th><th>Reply</th></tr></thead>
                <tbody>
                  {rows.map((h) => (
                    <tr key={h.historyId}>
                      <td className="tdc-nowrap">{new Date(h.createdAt).toLocaleString("en-GB")}</td>
                      <td>{statusName(h.newStatus)}</td>
                      <td>{h.adminResponse || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={() => setRows(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ComplaintHistory;
