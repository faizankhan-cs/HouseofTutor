// [FRIEND-B5] appeals from blocked students and tutors
import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api, { errorText } from "../../components/friendApi";

function AdminRestoreRequests({ onNavigate }) {
  const [rows, setRows] = useState([]);

  const load = () =>
    api.get("/AccountRestore/admin/pending")
      .then((res) => setRows(res.data))
      .catch((error) => console.error("Restore requests error:", error));

  useEffect(() => {
    load();
  }, []);

  const decide = async (row, approve) => {
    const adminRemarks = window.prompt(`${approve ? "Restore" : "Keep blocked"}: ${row.fullName}. Note (optional):`);
    if (adminRemarks === null) return;
    try {
      const res = await api.put(`/AccountRestore/admin/${row.restoreRequestId}/decision`, { approve, adminRemarks });
      alert(res.data.message);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to save the decision."));
    }
  };

  return (
    <AdminLayout currentScreen="adminrestore" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Restore Requests</h2>
          <p className="tdc-subtitle">Blocked users asking to get their account back</p>
        </div>
      </div>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Message</th><th>Sent</th><th>Action</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6">No pending requests.</td></tr>}
            {rows.map((r) => (
              <tr key={r.restoreRequestId}>
                <td>{r.fullName}</td>
                <td>{r.email}</td>
                <td>{r.role}</td>
                <td>{r.requestMessage || "—"}</td>
                <td className="tdc-nowrap">{new Date(r.requestedAt).toLocaleDateString("en-GB")}</td>
                <td className="tdc-nowrap">
                  <div className="tdc-actions">
                    <button className="tdc-btn tdc-btn-primary" onClick={() => decide(r, true)}>Restore</button>
                    <button className="tdc-btn tdc-btn-danger" onClick={() => decide(r, false)}>Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export default AdminRestoreRequests;
