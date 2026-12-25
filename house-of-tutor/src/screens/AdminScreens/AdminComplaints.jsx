// [TASK-21: Complaints] NEW SCREEN - admin replies to and resolves complaints
import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "../../components/AdminLayout";
import { SERVER_BASE } from "../../assets/config";
import ComplaintHistory from "../../components/ComplaintHistory"; // [FRIEND-B6]
import { statusName } from "../../components/complaintStatus"; // [MARYAM-M4]

const API = `${SERVER_BASE}/api/Complaint`;
const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

function AdminComplaints({ onNavigate }) {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState("Open");
  const [replying, setReplying] = useState(null);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    axios
      .get(`${API}/all`, authHeader())
      .then((res) => setList(res.data?.complaints || []))
      .catch((error) => console.error("Complaints load error:", error));

  useEffect(() => {
    load();
  }, []);

  const resolve = async () => {
    try {
      setSaving(true);
      const res = await axios.put(`${API}/${replying.complaintId}/resolve`, { reply }, authHeader());
      alert(res.data?.message || "Complaint resolved.");
      setReplying(null);
      load();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to resolve.");
    } finally {
      setSaving(false);
    }
  };

  // [FRIEND-B6]
  const review = async (c, status) => {
    const text = window.prompt(status === "InReview" ? "Note to the sender:" : "Why is it rejected?");
    if (!text?.trim()) return;
    try {
      const res = await axios.put(`${API}/${c.complaintId}/review`, { status, reply: text }, authHeader());
      alert(res.data.message);
      load();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update.");
    }
  };
  const open = filter === "Open" || filter === "InReview";

  const shown = list.filter((c) => c.status === filter);

  return (
    <AdminLayout currentScreen="admincomplaints" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Complaints</h2>
          <p className="tdc-subtitle">Complaints from students, parents and tutors</p>
        </div>
      </div>

      <div className="tdc-actions" style={{ marginBottom: 12 }}>
        {["Open", "InReview", "Resolved", "Rejected"].map((s) => (
          <button key={s} className={`tdc-btn ${filter === s ? "tdc-btn-primary" : "tdc-btn-outline"}`} onClick={() => setFilter(s)}>
            {statusName(s)} ({list.filter((c) => c.status === s).length})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="no-data">No {statusName(filter).toLowerCase()} complaints.</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                <th className="tdc-col-left">From</th>
                <th className="tdc-col-left">Against</th>
                <th className="tdc-col-left">Subject</th>
                <th className="tdc-col-left">Details</th>
                <th className="tdc-col-left">{open ? "Action" : "Reply"}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.complaintId}>
                  <td className="tdc-nowrap">{c.date}</td>
                  <td className="tdc-col-left">
                    <div className="tdc-strong">{c.fullName}</div>
                    <div className="tas2-muted">{c.role}</div>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-strong">{c.against || "-"}</div>
                    <div className="tas2-muted">{c.againstRole}</div>
                    {c.relatedClass && <div className="tas2-muted">{c.relatedClass}</div>}
                  </td>
                  <td className="tdc-col-left tdc-strong">{c.subject}</td>
                  <td className="tdc-col-left">{c.message}</td>
                  <td className="tdc-col-left">
                    {open ? (
                      <div className="tdc-actions">
                        <button className="tdc-btn tdc-btn-primary" onClick={() => { setReplying(c); setReply(""); }}>
                          Reply &amp; resolve
                        </button>
                        {filter === "Open" && <button className="tdc-btn tdc-btn-outline" onClick={() => review(c, "InReview")}>In review</button>}
                        <button className="tdc-btn tdc-btn-danger" onClick={() => review(c, "Rejected")}>Reject</button>
                        <ComplaintHistory complaint={c} />
                      </div>
                    ) : (
                      <>
                        {c.reply}
                        <div className="tas2-muted">{c.resolvedDate}</div>
                        <ComplaintHistory complaint={c} />
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {replying && (
        <div className="td-modal-overlay" onClick={() => !saving && setReplying(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Reply &amp; resolve</h3>
            <p className="td-modal-subtitle">{replying.subject} — {replying.fullName}</p>
            <label className="td-modal-label">Reply</label>
            <textarea className="td-modal-input" rows={4} maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={saving} onClick={() => setReplying(null)}>Cancel</button>
              <button className="td-save-btn" disabled={saving || !reply.trim()} onClick={resolve}>Resolve</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminComplaints;
