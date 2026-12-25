// [TASK-20: Announcements] NEW SCREEN - admin add / edit / delete
import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "../../components/AdminLayout";
import { confirmDialog } from "../../components/notifier";
import { SERVER_BASE } from "../../assets/config";

const API = `${SERVER_BASE}/api/Announcement`;
const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
const empty = { title: "", message: "", audience: "All" };

function AdminAnnouncements({ onNavigate }) {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () =>
    axios
      .get(API, authHeader())
      .then((res) => setList(res.data?.announcements || []))
      .catch((error) => console.error("Announcements load error:", error));

  useEffect(() => {
    load();
  }, []);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const reset = () => {
    setForm(empty);
    setEditingId(null);
  };

  const run = async (request) => {
    try {
      setSaving(true);
      const res = await request();
      alert(res.data?.message || "Done.");
      reset();
      load();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const save = () =>
    run(() => (editingId ? axios.put(`${API}/${editingId}`, form, authHeader()) : axios.post(API, form, authHeader())));

  const edit = (a) => {
    setEditingId(a.announcementId);
    setForm({ title: a.title, message: a.message, audience: a.audience });
  };

  const remove = async (a) => {
    if (!await confirmDialog(`Delete the announcement "${a.title}"?`)) return;
    run(() => axios.delete(`${API}/${a.announcementId}`, authHeader()));
  };

  return (
    <AdminLayout currentScreen="adminannouncements" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Announcements</h2>
          <p className="tdc-subtitle">Post notices for students, tutors and parents</p>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 16 }}>
        <input className="td-modal-input" style={{ flex: "1 1 200px" }} placeholder="Title" maxLength={100} value={form.title} onChange={set("title")} />
        <input className="td-modal-input" style={{ flex: "3 1 320px" }} placeholder="Message" maxLength={1000} value={form.message} onChange={set("message")} />
        <select className="td-modal-input" style={{ flex: "0 1 140px" }} value={form.audience} onChange={set("audience")}>
          <option value="All">Everyone</option>
          <option value="Student">Students</option>
          <option value="Tutor">Tutors</option>
          <option value="Parent">Parents</option>
        </select>
        <button className="td-save-btn" disabled={saving || !form.title.trim() || !form.message.trim()} onClick={save}>
          {editingId ? "Save changes" : "Post"}
        </button>
        {editingId && <button className="td-cancel-btn" onClick={reset}>Cancel edit</button>}
      </div>

      {list.length === 0 ? (
        <p className="no-data">No announcements yet.</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                <th className="tdc-col-left">Title</th>
                <th className="tdc-col-left">Message</th>
                <th>For</th>
                <th className="tdc-th-actions">Action</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.announcementId}>
                  <td className="tdc-nowrap">{a.date}</td>
                  <td className="tdc-col-left tdc-strong">{a.title}</td>
                  <td className="tdc-col-left">{a.message}</td>
                  <td>{a.audience === "All" ? "Everyone" : `${a.audience}s`}</td>
                  <td className="tdc-nowrap">
                    <div className="tdc-actions">
                      <button className="tdc-btn tdc-btn-outline" onClick={() => edit(a)}>Edit</button>
                      <button className="tdc-btn tdc-btn-danger" onClick={() => remove(a)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminAnnouncements;
