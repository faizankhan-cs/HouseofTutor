// [FRIEND-B1: Edit subject]
import React, { useState } from "react";
import api, { errorText } from "./friendApi";

const FIELDS = [
  ["courseTitle", "Course title", "text"],
  ["standardDurationWeeks", "Duration (weeks)", "number"],
  ["standardClassesPerWeek", "Classes / week", "number"],
  // [FRIEND-B3]
  ["visitingMinRate", "Visiting tutor min rate (PKR)", "number"],
  ["visitingMaxRate", "Visiting tutor max rate (PKR)", "number"],
  ["nonVisitingMinRate", "Non-visiting tutor min rate (PKR)", "number"],
  ["nonVisitingMaxRate", "Non-visiting tutor max rate (PKR)", "number"],
];

const TICKS = [
  ["isProgramming", "Programming course"],
  ["hasLabComponent", "Has a lab"],
];

function EditSubjectModal({ subject, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(FIELDS.map(([key]) => [key, subject[key] ?? (key.endsWith("MinRate") ? subject.minRate : key.endsWith("MaxRate") ? subject.maxRate : "") ?? ""])),
    ...Object.fromEntries(TICKS.map(([key]) => [key, Boolean(subject[key])])),
  }));
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const body = {
        ...Object.fromEntries(FIELDS.map(([key, , type]) => [key, type === "number" ? Number(form[key]) : form[key]])),
        ...Object.fromEntries(TICKS.map(([key]) => [key, form[key]])),
      };
      body.minRate = body.nonVisitingMinRate;
      body.maxRate = body.nonVisitingMaxRate;
      const res = await api.put(`/Admin/update-subject/${subject.id}`, body);
      alert(res.data.message);
      onSaved();
      onClose();
    } catch (error) {
      alert(errorText(error, "Failed to update the subject."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="td-modal-overlay" onClick={() => !saving && onClose()}>
      <form className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h3 className="td-modal-title">Edit subject</h3>
        {FIELDS.map(([key, label, type]) => (
          <React.Fragment key={key}>
            <label className="td-modal-label">{label}</label>
            <input className="td-modal-input" type={type} min="0" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </React.Fragment>
        ))}
        {TICKS.map(([key, label]) => (
          <label key={key} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
            {label}
          </label>
        ))}
        <div className="td-modal-actions">
          <button type="button" className="td-cancel-btn" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="td-save-btn" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

export default EditSubjectModal;
