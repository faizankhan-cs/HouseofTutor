import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminSubject({ onNavigate }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [minRate, setMinRate] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_ADMIN}/all-subjects`);
      setSubjects(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch subjects error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async () => {
    if (!courseTitle.trim()) return alert("Please enter course name");
    if (!minRate.trim()) return alert("Please enter minimum rate");
    if (!maxRate.trim()) return alert("Please enter maximum rate");

    try {
      setSaving(true);
      const response = await axios.post(`${API_ADMIN}/add-subject`, {
        courseTitle: courseTitle.trim(),
        minRate: Number(minRate),
        maxRate: Number(maxRate),
      });
      alert(response.data?.message || "Subject added successfully");
      setCourseTitle("");
      setMinRate("");
      setMaxRate("");
      setShowForm(false);
      fetchSubjects();
    } catch (error) {
      console.error("Add subject error:", error);
      alert(error.response?.data?.message || "Failed to add subject");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) return;
    try {
      const response = await axios.delete(`${API_ADMIN}/delete-subject/${id}`);
      alert(response.data?.message || "Subject deleted successfully");
      fetchSubjects();
    } catch (error) {
      console.error("Delete subject error:", error);
      alert(error.response?.data?.message || "Failed to delete subject");
    }
  };

  return (
    <AdminLayout currentScreen="adminsubject" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Subjects</h2>
        <p className="admin-subject-subtitle">Manage your curriculum and categories</p>
      </div>

      {loading ? (
        <p className="loader">Loading subjects...</p>
      ) : subjects.length > 0 ? (
        subjects.map((subject) => (
          <div className="admin-subject-row" key={subject.id}>
            <div>
              <p className="admin-subject-name">{subject.courseTitle}</p>
              <p className="admin-subject-subtitle" style={{ margin: 0 }}>
                Rate: Rs. {subject.adminSetMinHourlyRate ?? "Not Set"} - Rs. {subject.adminSetMaxHourlyRate ?? "Not Set"}
              </p>
            </div>
            <div className="admin-subject-actions">
              <span className="admin-subject-delete" style={{ cursor: "pointer" }} onClick={() => handleDeleteSubject(subject.id)}>🗑️</span>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No subjects found.</p>
      )}

      {showForm && (
        <div className="admin-subject-row" style={{ flexDirection: "column", alignItems: "stretch", gap: "8px" }}>
          <input
            type="text"
            className="td-modal-input"
            placeholder="Course Title"
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            disabled={saving}
          />
          <input
            type="number"
            className="td-modal-input"
            placeholder="Minimum Hourly Rate"
            value={minRate}
            onChange={(e) => setMinRate(e.target.value)}
            disabled={saving}
          />
          <input
            type="number"
            className="td-modal-input"
            placeholder="Maximum Hourly Rate"
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            disabled={saving}
          />
          <div className="td-modal-actions">
            <button className="td-save-btn" onClick={handleAddSubject} disabled={saving}>
              {saving ? "Saving..." : "Save Subject"}
            </button>
            <button className="td-cancel-btn" onClick={() => setShowForm(false)} disabled={saving}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="admin-subject-add-row">
        <button className="admin-subject-add-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close" : "+ Add Subject"}
        </button>
      </div>

    </AdminLayout>
  );
}

export default AdminSubject;