// [MARYAM-M7] tutor: take over a student, and see students who moved
import React, { useEffect, useState } from "react";
import TeacherLayout from "../../components/TeacherLayout";
import ReplacementTable from "../../components/ReplacementTable";
import api, { errorText } from "../../components/friendApi";

function TeacherReplacement({ onNavigate }) {
  const [data, setData] = useState({ pending: [], taken: [], leaving: [] });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api.get("/TutorReplacement/tutor")
      .then((res) => setData(res.data))
      .catch((error) => console.error("Replacement load error:", error));

  useEffect(() => { load(); }, []);

  const respond = async (r, accept) => {
    const reason = accept ? null : window.prompt("Why are you declining?");
    if (!accept && reason === null) return;
    try {
      setSaving(true);
      const res = await api.put(`/TutorReplacement/tutor/respond/${r.replacementId}`, { accept, reason });
      alert(res.data.message);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to answer."));
    } finally {
      setSaving(false);
    }
  };

  const actions = (r) => (
    <div className="tdc-actions">
      <button className="tdc-btn tdc-btn-primary" disabled={saving} onClick={() => respond(r, true)}>Accept</button>
      <button className="tdc-btn tdc-btn-danger" disabled={saving} onClick={() => respond(r, false)}>Decline</button>
    </div>
  );

  const section = (title, rows, extra) => (
    <div className="bku-section">
      <div className="bku-section-head"><h3 className="bku-section-title">{title}</h3></div>
      <ReplacementTable rows={rows} showStudent actions={extra} empty="Nothing here." />
    </div>
  );

  return (
    <TeacherLayout currentScreen="teacherreplacement" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Tutor Replacement</h2>
          <p className="tdc-subtitle">Students moving to or from you</p>
        </div>
      </div>
      {section("Waiting for your answer", data.pending, actions)}
      {section("Students you took over", data.taken)}
      {section("Students asking to leave you", data.leaving)}
    </TeacherLayout>
  );
}

export default TeacherReplacement;
