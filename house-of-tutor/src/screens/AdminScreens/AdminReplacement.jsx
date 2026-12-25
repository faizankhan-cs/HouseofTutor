// [MARYAM-M7] admin: review replacement requests and assign the new tutor
import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import ReplacementTable from "../../components/ReplacementTable";
import TutorChoice from "../../components/TutorChoice";
import api, { errorText } from "../../components/friendApi";

const OPEN = ["Pending", "Under Review", "Tutor Assignment Pending"];

function AdminReplacement({ onNavigate }) {
  const [list, setList] = useState([]);
  const [showClosed, setShowClosed] = useState(false);
  const [assigning, setAssigning] = useState(null);
  const [tutorId, setTutorId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    api.get("/TutorReplacement/admin/requests")
      .then((res) => setList(res.data))
      .catch((error) => console.error("Replacement load error:", error));

  useEffect(() => { load(); }, []);

  const review = async (r, body) => {
    try {
      setSaving(true);
      const res = await api.put(`/TutorReplacement/admin/review/${r.replacementId}`, body);
      alert(res.data.message);
      setAssigning(null);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to update."));
    } finally {
      setSaving(false);
    }
  };

  const reject = (r) => {
    const why = window.prompt("Why is it rejected?");
    if (why?.trim()) review(r, { decision: "Rejected", remarks: why });
  };

  const actions = (r) => (
    <div className="tdc-actions">
      <button className="tdc-btn tdc-btn-primary" onClick={() => { setAssigning(r); setTutorId(String(r.assignedTutorId || r.preferredTutorId || "")); setRemarks(""); }}>
        Assign tutor
      </button>
      {r.status === "Pending" && <button className="tdc-btn tdc-btn-outline" disabled={saving} onClick={() => review(r, { decision: "Under Review" })}>In review</button>}
      <button className="tdc-btn tdc-btn-danger" disabled={saving} onClick={() => reject(r)}>Reject</button>
    </div>
  );

  const shown = list.filter((r) => OPEN.includes(r.status) !== showClosed);

  return (
    <AdminLayout currentScreen="adminreplacement" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Tutor Replacement</h2>
          <p className="tdc-subtitle">Students asking to change their tutor</p>
        </div>
      </div>

      <div className="tdc-actions" style={{ marginBottom: 12 }}>
        {[false, true].map((closed) => (
          <button key={String(closed)} className={`tdc-btn ${showClosed === closed ? "tdc-btn-primary" : "tdc-btn-outline"}`} onClick={() => setShowClosed(closed)}>
            {closed ? "Closed" : "Open"} ({list.filter((r) => OPEN.includes(r.status) !== closed).length})
          </button>
        ))}
      </div>

      <ReplacementTable rows={shown} showStudent actions={showClosed ? null : actions} />

      {assigning && (
        <div className="td-modal-overlay" onClick={() => !saving && setAssigning(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Assign new tutor</h3>
            <p className="td-modal-subtitle">{assigning.student} — {assigning.course}</p>
            <TutorChoice path={`/TutorReplacement/requests/${assigning.replacementId}/candidates`} value={tutorId} onChange={setTutorId} />
            <label className="td-modal-label">Remarks (optional)</label>
            <textarea className="td-modal-input" rows={3} maxLength={500} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={saving} onClick={() => setAssigning(null)}>Cancel</button>
              <button className="td-save-btn" disabled={saving || !tutorId} onClick={() => review(assigning, { decision: "Approved", tutorId: Number(tutorId), remarks })}>Approve</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminReplacement;
