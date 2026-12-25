// [FRIEND-B1: Verify tutor transcripts]
import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api, { errorText } from "../../components/friendApi";
import { SERVER_BASE } from "../../assets/config";

function AdminTranscripts({ onNavigate }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    try {
      const res = await api.get("/Admin/pending-tutor-courses");
      setItems(res.data.items);
    } catch (error) {
      alert(errorText(error, "Failed to load transcripts."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (id, status, remarks) => {
    try {
      const res = await api.put(`/Admin/verify-tutor-course/${id}`, { status, remarks });
      alert(res.data.message);
      setRejecting(null);
      setReason("");
      load();
    } catch (error) {
      alert(errorText(error, "Failed to save the decision."));
    }
  };

  return (
    <AdminLayout currentScreen="admintranscripts" onNavigate={onNavigate}>
      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Tutor Transcripts</h2>
        <p className="admin-subject-subtitle">Check the grade proof tutors uploaded for their courses</p>
      </div>

      {loading ? (
        <p className="loader">Loading...</p>
      ) : items.length === 0 ? (
        <p className="no-data">No transcripts are waiting.</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Tutor</th>
                <th>Course</th>
                <th>Grade</th>
                <th>Institute</th>
                <th>File</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.evidenceId}>
                  <td className="tdc-col-left"><strong>{i.tutorName}</strong></td>
                  <td>{i.courseTitle}</td>
                  <td>{i.grade || "—"}</td>
                  <td>{i.institute || "—"}</td>
                  <td><a href={`${SERVER_BASE}${i.filePath}`} target="_blank" rel="noopener noreferrer">{i.fileName}</a></td>
                  <td>
                    <div className="tdc-actions">
                      <button className="tdc-btn tdc-btn-primary" onClick={() => decide(i.evidenceId, "Verified")}>Approve</button>
                      <button className="tdc-btn tdc-btn-outline" onClick={() => setRejecting(i.evidenceId)}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejecting && (
        <div className="td-modal-overlay" onClick={() => setRejecting(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Reject transcript</h3>
            <label className="td-modal-label">Reason</label>
            <input className="td-modal-input" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={() => setRejecting(null)}>Cancel</button>
              <button className="td-save-btn" onClick={() => decide(rejecting, "Rejected", reason)}>Reject</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminTranscripts;
