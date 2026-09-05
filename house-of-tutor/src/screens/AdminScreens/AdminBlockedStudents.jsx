import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminBlockedStudents({ onNavigate }) {
  const [blockedStudents, setBlockedStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlockedStudents();
  }, []);

  const fetchBlockedStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/blocked-students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBlockedStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch blocked students error:", error);
    } finally {
      setLoading(false);
    }
  };

  const restoreStudent = async (studentId) => {
    if (!window.confirm("Restore this student's account?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/restore-student/${studentId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Student restored successfully");
      fetchBlockedStudents();
    } catch (error) {
      console.error("Restore student error:", error);
      alert(error.response?.data?.message || "Unable to restore student");
    }
  };

  return (
    <AdminLayout currentScreen="adminblockedstudents" onNavigate={onNavigate}>
      <h2 className="admin-subject-title">Blocked Students</h2>

      {loading ? (
        <p className="loader">Loading blocked students...</p>
      ) : blockedStudents.length > 0 ? (
        blockedStudents.map((student) => (
          <div className="abl-card" key={student.studentId}>
            <div className="abl-top">
              <span className="abl-emoji">🎓</span>
              <div className="abl-info">
                <p className="abl-name">{student.fullName}</p>
                <p className="abl-subject">{student.email} — {student.location || "No location"}</p>
              </div>
            </div>
            <div className="abl-actions">
              <button className="abl-btn-restore" onClick={() => restoreStudent(student.studentId)}>
                <span className="abl-btn-icon">🔄</span> Restore
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No blocked students.</p>
      )}

    </AdminLayout>
  );
}

export default AdminBlockedStudents;
