// [FRIEND-B1: Edit / delete course content]
import React, { useState } from "react";
import api, { errorText } from "./friendApi";
import { confirmDialog } from "./notifier";

function ContentActions({ item, onChanged }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.title.trim()) return alert("Please enter a title.");
    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("description", form.description.trim());
    if (form.file) data.append("file", form.file);
    try {
      setSaving(true);
      await api.put(`/Student/update-course-content/${item.content_id}`, data);
      setForm(null);
      onChanged();
    } catch (error) {
      alert(errorText(error, "Failed to update the file."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!await confirmDialog("Delete this file?")) return;
    try {
      await api.delete(`/Student/delete-course-content/${item.content_id}`);
      onChanged();
    } catch (error) {
      alert(errorText(error, "Failed to delete the file."));
    }
  };

  if (!form) {
    return (
      <div className="tdc-actions">
        <button className="tdc-btn tdc-btn-outline" onClick={() => setForm({ title: item.title || "", description: item.description || "", file: null })}>Edit</button>
        <button className="tdc-btn tdc-btn-outline" onClick={remove}>Delete</button>
      </div>
    );
  }

  return (
    <div>
      <input className="td-modal-input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <input className="td-modal-input" placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <input className="td-modal-input" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} />
      <div className="tdc-actions">
        <button className="tdc-btn tdc-btn-primary" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
        <button className="tdc-btn tdc-btn-outline" onClick={() => setForm(null)} disabled={saving}>Cancel</button>
      </div>
    </div>
  );
}

export default ContentActions;
