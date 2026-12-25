// Advanced filters of Find Tutor
import React, { useState } from "react";
import { NO_FILTERS } from "./tutorFilters";

const FIELDS = [
  ["rating", "Minimum rating", { type: "number", min: 0, max: 5, step: 0.5 }],
  ["experience", "Minimum experience (years)", { type: "number", min: 0 }],
  ["minFee", "Minimum fee (Rs.)", { type: "number", min: 0 }],
  ["maxFee", "Maximum fee (Rs.)", { type: "number", min: 0 }],
  ["distance", "Maximum distance (km)", { type: "number", min: 0 }],
  ["qualification", "Qualification contains", { type: "text" }],
];

function AdvancedFilters({ value, showDistance, onApply, onClose }) {
  const [form, setForm] = useState(value);
  const set = (name, v) => setForm({ ...form, [name]: v });

  return (
    <div className="td-modal-overlay" onClick={onClose}>
      <form
        className="td-modal-box"
        style={{ width: "min(560px, 92vw)", maxWidth: "none" }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onApply(form);
        }}
      >
        <h3 className="td-modal-title">Advanced filters</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
          {FIELDS.filter(([name]) => showDistance || name !== "distance").map(([name, label, props]) => (
            <label key={name} className="td-modal-label">
              {label}
              <input className="td-modal-input" {...props} value={form[name]} onChange={(e) => set(name, e.target.value)} />
            </label>
          ))}
        </div>
        <label className="td-modal-label" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" checked={form.lab} onChange={(e) => set("lab", e.target.checked)} />
          Only tutors with completed lab
        </label>
        <div className="td-modal-actions">
          <button type="button" className="td-cancel-btn" onClick={() => setForm(NO_FILTERS)}>Clear filters</button>
          <button type="submit" className="td-save-btn">Apply filters</button>
        </div>
      </form>
    </div>
  );
}

export default AdvancedFilters;
