// [TASK-11: Course topics] NEW COMPONENT
// Admin window to manage the topics of one subject (e.g. T1, T2, T3): add, rename, delete.
// Backend: GET    /api/Admin/course-topics/{courseId}
//          POST   /api/Admin/add-course-topic          { courseId, title }
//          PUT    /api/Admin/update-course-topic/{id}  { title }
//          DELETE /api/Admin/delete-course-topic/{id}
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_ADMIN } from "../assets/config";
import { confirmDialog } from "./notifier";

function CourseTopicsModal({ course, onClose }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

  const load = async () => {
    try {
      const res = await axios.get(`${API_ADMIN}/course-topics/${course.id}`, authHeader());
      setTopics(res.data.topics || []);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to load topics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id]);

  const run = async (action, fallback) => {
    try {
      setBusy(true);
      await action();
      await load();
    } catch (error) {
      alert(error.response?.data?.message || fallback);
    } finally {
      setBusy(false);
    }
  };

  const add = () =>
    run(async () => {
      await axios.post(`${API_ADMIN}/add-course-topic`, { courseId: course.id, title: newTitle.trim() }, authHeader());
      setNewTitle("");
    }, "Failed to add the topic.");

  const saveEdit = () =>
    run(async () => {
      await axios.put(`${API_ADMIN}/update-course-topic/${editId}`, { title: editTitle.trim() }, authHeader());
      setEditId(null);
    }, "Failed to rename the topic.");

  const remove = async (t) => {
    const ok = await confirmDialog(`Delete the topic "${t.title}"? Attendance already saved keeps its text.`);
    if (!ok) return;
    run(async () => {
      const res = await axios.delete(`${API_ADMIN}/delete-course-topic/${t.topicId}`, authHeader());
      alert(res.data?.message); // [MESAM] says when it was only switched off
    }, "Failed to delete the topic.");
  };

  return (
    <div className="td-modal-overlay" onClick={() => !busy && onClose()}>
      <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="td-modal-title">Topics - {course.courseTitle}</h3>
        <p className="td-modal-subtitle">Tutors pick from this list when they mark attendance.</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            className="td-modal-input"
            style={{ margin: 0, flex: 1 }}
            type="text"
            maxLength={150}
            placeholder="New topic, e.g. Normalization"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && newTitle.trim() && !busy && add()}
          />
          <button className="td-save-btn" disabled={busy || !newTitle.trim()} onClick={add}>Add</button>
        </div>

        {loading ? (
          <p className="loader">Loading topics...</p>
        ) : topics.length === 0 ? (
          <p className="no-data">No topics yet.</p>
        ) : (
          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th className="tdc-col-left">Topic</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t, i) => (
                  <tr key={t.topicId}>
                    <td>{i + 1}</td>
                    <td className="tdc-col-left">
                      {editId === t.topicId ? (
                        <input
                          className="td-modal-input"
                          style={{ margin: 0 }}
                          maxLength={150}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && editTitle.trim() && !busy && saveEdit()}
                        />
                      ) : (
                        <span className="tdc-strong">{t.title}</span>
                      )}
                    </td>
                    <td className="tdc-nowrap">
                      {editId === t.topicId ? (
                        <>
                          <button className="td-save-btn" disabled={busy || !editTitle.trim()} onClick={saveEdit}>Save</button>{" "}
                          <button className="td-cancel-btn" disabled={busy} onClick={() => setEditId(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="td-cancel-btn" disabled={busy} onClick={() => { setEditId(t.topicId); setEditTitle(t.title); }}>Rename</button>{" "}
                          <button className="td-cancel-btn" disabled={busy} onClick={() => remove(t)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="td-modal-actions">
          <button className="td-cancel-btn" disabled={busy} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default CourseTopicsModal;