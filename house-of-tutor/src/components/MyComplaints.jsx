// [TASK-21: Complaints] NEW COMPONENT - file a complaint and see own complaints (student and parent)
import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_BASE } from "../assets/config";
import ComplaintHistory from "./ComplaintHistory"; // [FRIEND-B6]
import ComplaintForm from "./ComplaintForm"; // [MARYAM-M4]
import { statusName } from "./complaintStatus";

const API = `${SERVER_BASE}/api/Complaint`;
const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

function MyComplaints({ parent }) {
  const [list, setList] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    axios
      .get(`${API}/my`, authHeader())
      .then((res) => setList(res.data?.complaints || []))
      .catch((error) => console.error("Complaints load error:", error));

  useEffect(() => {
    load();
  }, []);

  const send = async () => {
    try {
      setSaving(true);
      const res = await axios.post(API, { subject, message }, authHeader());
      alert(res.data?.message || "Complaint sent.");
      setSubject("");
      setMessage("");
      load();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send the complaint.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Complaints</h2>
          <p className="tdc-subtitle">Tell the admin about a problem and see the reply</p>
        </div>
      </div>

      {!parent ? <ComplaintForm onSent={load} /> : (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 16 }}>
        <input className="td-modal-input" style={{ flex: "1 1 200px" }} placeholder="Subject" maxLength={100} value={subject} onChange={(e) => setSubject(e.target.value)} />
        <input className="td-modal-input" style={{ flex: "3 1 320px" }} placeholder="Describe the problem" maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className="td-save-btn" disabled={saving || !subject.trim() || !message.trim()} onClick={send}>
          {saving ? "Sending..." : "Send complaint"}
        </button>
      </div>
      )}

      {list.length === 0 ? (
        <p className="no-data">No complaints yet.</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                {!parent && <th className="tdc-col-left">Against</th>}
                <th className="tdc-col-left">Subject</th>
                <th className="tdc-col-left">Details</th>
                <th>Status</th>
                <th className="tdc-col-left">Admin reply</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.complaintId}>
                  <td className="tdc-nowrap">{c.date}</td>
                  {!parent && (
                    <td className="tdc-col-left">
                      {c.against || "-"}
                      {c.relatedClass && <div className="tas2-muted">{c.relatedClass}</div>}
                    </td>
                  )}
                  <td className="tdc-col-left tdc-strong">{c.subject}</td>
                  <td className="tdc-col-left">{c.message}</td>
                  <td><span className={c.status === "Resolved" ? "att-present" : "tdc-type"}>{statusName(c.status)}</span></td>
                  <td className="tdc-col-left">{c.reply || "-"} <ComplaintHistory complaint={c} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default MyComplaints;
