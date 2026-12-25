// [MARYAM-M7] student: ask to change the tutor of a running course
import React, { useEffect, useState } from "react";
import StudentLayout from "../../components/StudentLayout";
import ReplacementTable from "../../components/ReplacementTable";
import TutorChoice from "../../components/TutorChoice";
import api, { errorText } from "../../components/friendApi";

const blank = { requestGroupId: "", reason: "", description: "", tutorId: "" };

function StudentReplacement({ onNavigate }) {
  const [options, setOptions] = useState({ assignments: [], reasons: [] });
  const [list, setList] = useState([]);
  const [form, setForm] = useState(blank);
  const [picking, setPicking] = useState(null);
  const [picked, setPicked] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    Promise.all([api.get("/TutorReplacement/options"), api.get("/TutorReplacement/my-requests")])
      .then(([o, m]) => { setOptions(o.data); setList(m.data); })
      .catch((error) => console.error("Replacement load error:", error));

  useEffect(() => { load(); }, []);

  const act = async (call, done) => {
    try {
      setSaving(true);
      const res = await call();
      alert(res.data.message);
      done?.();
      load();
    } catch (error) {
      alert(errorText(error, "Something went wrong."));
    } finally {
      setSaving(false);
    }
  };

  const send = () =>
    act(() => api.post("/TutorReplacement/request", {
      requestGroupId: Number(form.requestGroupId),
      reason: form.reason,
      description: form.description,
      preferredTutorId: form.tutorId ? Number(form.tutorId) : null,
    }), () => setForm(blank));

  const actions = (r) => {
    const choosing = r.status === "Tutor Assignment Pending" && !r.assignedTutorId;
    return (
      <div className="tdc-actions">
        {choosing && <button className="tdc-btn tdc-btn-primary" onClick={() => { setPicking(r); setPicked(""); }}>Choose tutor</button>}
        {(choosing || r.status === "Pending") && (
          <button className="tdc-btn tdc-btn-danger" disabled={saving} onClick={() => window.confirm("Cancel this request?") && act(() => api.put(`/TutorReplacement/cancel/${r.replacementId}`))}>
            Cancel
          </button>
        )}
      </div>
    );
  };

  return (
    <StudentLayout currentScreen="studentreplacement" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Change Tutor</h2>
          <p className="tdc-subtitle">Ask the admin to replace the tutor of a running course</p>
        </div>
      </div>

      <div className="bku-section">
        <div className="bku-section-head"><h3 className="bku-section-title">New request</h3></div>
        {options.assignments.length === 0 ? (
          <p className="no-data">You have no running one-to-one course.</p>
        ) : (
          <div style={{ maxWidth: 640 }}>
            <label className="td-modal-label">Course</label>
            <select className="td-modal-input" value={form.requestGroupId} onChange={(e) => setForm({ ...form, requestGroupId: e.target.value, tutorId: "" })}>
              <option value="">Select a course</option>
              {options.assignments.map((a) => (
                <option key={a.requestGroupId} value={a.requestGroupId}>{a.course} with {a.tutor} ({a.classesLeft} classes left)</option>
              ))}
            </select>
            <label className="td-modal-label">Reason</label>
            <select className="td-modal-input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
              <option value="">Select a reason</option>
              {options.reasons.map((r) => <option key={r}>{r}</option>)}
            </select>
            <label className="td-modal-label">Details (optional)</label>
            <textarea className="td-modal-input" rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {form.requestGroupId && (
              <>
                <label className="td-modal-label">Preferred new tutor (optional)</label>
                <TutorChoice path={`/TutorReplacement/candidates/${form.requestGroupId}`} value={form.tutorId} emptyLabel="Let the admin choose" onChange={(tutorId) => setForm({ ...form, tutorId })} />
              </>
            )}
            <div className="tdc-actions" style={{ marginTop: 10 }}>
              <button className="tdc-btn tdc-btn-primary" disabled={saving || !form.requestGroupId || !form.reason} onClick={send}>Send request</button>
            </div>
          </div>
        )}
      </div>

      <ReplacementTable rows={list} actions={actions} />

      {picking && (
        <div className="td-modal-overlay" onClick={() => !saving && setPicking(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Choose another tutor</h3>
            <p className="td-modal-subtitle">{picking.course}</p>
            <TutorChoice path={`/TutorReplacement/requests/${picking.replacementId}/candidates`} value={picked} onChange={setPicked} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={saving} onClick={() => setPicking(null)}>Close</button>
              <button className="td-save-btn" disabled={saving || !picked} onClick={() => act(() => api.put(`/TutorReplacement/select-tutor/${picking.replacementId}`, { tutorId: Number(picked) }), () => setPicking(null))}>Send to tutor</button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentReplacement;
