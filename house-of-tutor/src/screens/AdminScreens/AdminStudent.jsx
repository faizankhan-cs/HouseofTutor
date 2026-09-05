import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminStudent({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch students error:", error);
    } finally {
      setLoading(false);
    }
  };

  const blockStudent = async (id) => {
    if (!window.confirm("Are you sure you want to block this student?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/block-student/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Student blocked successfully");
      fetchStudents();
    } catch (error) {
      console.error("Block student error:", error);
      alert(error.response?.data?.message || "Unable to block student");
    }
  };

  const rejectStudent = async (id) => {
    if (!window.confirm("Are you sure you want to reject this student?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/reject-student/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Student rejected successfully");
      fetchStudents();
    } catch (error) {
      console.error("Reject student error:", error);
      alert(error.response?.data?.message || "Unable to reject student");
    }
  };

  return (
    <AdminLayout currentScreen="adminstudent" onNavigate={onNavigate}>

      {loading ? (
        <p className="loader">Loading students...</p>
      ) : students.length > 0 ? (
        students.map((student) => (
          <div className="admin-student-card" key={student.id}>
            <div className="admin-student-top">
              <span className="admin-student-emoji">🎓</span>
              <div>
                <p className="admin-student-name">{student.fullName}</p>
                <p className="admin-student-semester">{student.email} — {student.location || "No location"}</p>
              </div>
            </div>
            <div className="admin-student-actions">
              <button className="admin-btn-view" onClick={() => blockStudent(student.id)}>Block</button>
              <button className="admin-btn-remove" onClick={() => rejectStudent(student.id)}>Reject</button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No students found.</p>
      )}

    </AdminLayout>
  );
}

export default AdminStudent;