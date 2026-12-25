// [FRIEND-B7] new assessment or edit of a draft
import React, { useState } from "react";
import api, { errorText } from "./friendApi";

const TYPES = ["Quiz", "Assignment", "MonthlyTest", "MidTerm", "Final"];

function AssessmentForm({ options, draft, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    courseId: draft?.courseId ?? options[0]?.courseId ?? "",
    studyGroupId: draft?.studyGroupId ?? "",
    assessmentType: draft?.assessmentType ?? "Quiz",
    title: draft?.title ?? "",
    description: draft?.description ?? "",
    instructions: draft?.instructions ?? "",
    totalMarks: draft?.totalMarks ?? "",
    passingMarks: draft?.passingMarks ?? "",
    assessmentDate: draft?.assessmentDate ?? "",
    submissionDeadline: draft?.submissionDeadline?.slice(0, 16) ?? "",
    topicIds: draft?.topicIds ?? [],
  }));
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState(null); // optional question file
  const [oldFile, setOldFile] = useState(draft?.questionFileName ?? null);
  const course = options.find((o) => o.courseId === Number(form.courseId));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const body = {
      ...form,
      courseId: Number(form.courseId),
      studyGroupId: form.studyGroupId ? Number(form.studyGroupId) : null,
      totalMarks: Number(form.totalMarks),
      passingMarks: Number(form.passingMarks),
      submissionDeadline: form.assessmentType === "Assignment" ? form.submissionDeadline : null,
    };
    try {
      setSaving(true);
      const res = draft ? await api.put(`/assessments/${draft.assessmentId}`, body) : await api.post("/assessments", body);
      const id = res.data.assessmentId;
      try {
        if (file) {
          const data = new FormData();
          data.append("file", file);
          await api.post(`/assessments/${id}/question-file`, data);
        } else if (draft?.questionFileName && !oldFile) {
          await api.delete(`/assessments/${id}/question-file`);
        }
        alert(res.data.message);
      } catch (error) {
        // the draft itself is already saved
        alert(`${res.data.message} But the question file was not changed: ${errorText(error, "upload failed.")}`);
      }
      onSaved();
    } catch (error) {
      alert(errorText(error, "Failed to save."));
    } finally {
      setSaving(false);
    }
  };

  const toggle = (id) =>
    setForm({ ...form, topicIds: form.topicIds.includes(id) ? form.topicIds.filter((t) => t !== id) : [...form.topicIds, id] });

  return (
    <div className="td-modal-overlay" onClick={() => !saving && onClose()}>
      <form className="td-modal-box td-modal-wide" style={{ maxHeight: "90vh", overflowY: "auto", textAlign: "left" }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h3 className="td-modal-title">{draft ? "Edit draft" : "New assessment"}</h3>
        <div className="admin-modal-two-col">
          <div>
            <label className="td-modal-label">Subject</label>
            <select className="td-modal-input" required value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value, studyGroupId: "", topicIds: [] })}>
              {options.map((o) => <option key={o.courseId} value={o.courseId}>{o.courseTitle}</option>)}
            </select>
          </div>
          <div>
            <label className="td-modal-label">For</label>
            <select className="td-modal-input" value={form.studyGroupId} onChange={set("studyGroupId")}>
              <option value="">All my students of this subject</option>
              {course?.groups.map((g) => <option key={g.studyGroupId} value={g.studyGroupId}>{g.groupName}</option>)}
            </select>
          </div>
          <div>
            <label className="td-modal-label">Type</label>
            <select className="td-modal-input" value={form.assessmentType} onChange={set("assessmentType")}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="td-modal-label">Title</label>
            <input className="td-modal-input" required maxLength={150} value={form.title} onChange={set("title")} />
          </div>
          <div>
            <label className="td-modal-label">Total marks</label>
            <input className="td-modal-input" type="number" step="0.01" min="0" required value={form.totalMarks} onChange={set("totalMarks")} />
          </div>
          <div>
            <label className="td-modal-label">Passing marks</label>
            <input className="td-modal-input" type="number" step="0.01" min="0" required value={form.passingMarks} onChange={set("passingMarks")} />
          </div>
          <div>
            <label className="td-modal-label">Date</label>
            <input className="td-modal-input" type="date" required value={form.assessmentDate} onChange={set("assessmentDate")} />
          </div>
          {form.assessmentType === "Assignment" && (
            <div>
              <label className="td-modal-label">Submission deadline</label>
              <input className="td-modal-input" type="datetime-local" required value={form.submissionDeadline} onChange={set("submissionDeadline")} />
            </div>
          )}
        </div>
        <label className="td-modal-label">Description</label>
        <input className="td-modal-input" maxLength={1000} value={form.description} onChange={set("description")} />
        <label className="td-modal-label">Instructions</label>
        <textarea className="td-modal-input" rows={2} maxLength={2000} value={form.instructions} onChange={set("instructions")} />
        <label className="td-modal-label">Question file (optional, 10 MB or smaller)</label>
        {oldFile && !file && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <span>{oldFile}</span>
            <button type="button" className="tdc-btn tdc-btn-danger" onClick={() => setOldFile(null)}>Remove</button>
          </div>
        )}
        <input className="td-modal-input" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files[0] || null)} />
        {course?.topics.length > 0 && (
          <>
            <label className="td-modal-label">Topics</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
              {course.topics.map((t) => (
                <label key={t.topicId} style={{ display: "flex", gap: 6 }}>
                  <input type="checkbox" checked={form.topicIds.includes(t.topicId)} onChange={() => toggle(t.topicId)} />
                  {t.topicName}
                </label>
              ))}
            </div>
          </>
        )}
        <div className="td-modal-actions">
          <button type="button" className="td-cancel-btn" disabled={saving} onClick={onClose}>Cancel</button>
          <button type="submit" className="td-save-btn" disabled={saving}>Save draft</button>
        </div>
      </form>
    </div>
  );
}

export default AssessmentForm;
