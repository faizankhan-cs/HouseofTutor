import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminTeacher({ onNavigate }) {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-tutors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const doAction = async (action, tutorId, label) => {
    if (!window.confirm(`Are you sure you want to ${label.toLowerCase()} this tutor?`)) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/${action}-tutor/${tutorId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || `Tutor ${label.toLowerCase()}ed successfully.`);
      fetchTutors();
    } catch (error) {
      console.error(`${action} tutor error:`, error);
      alert(error.response?.data?.message || `Unable to ${label.toLowerCase()} tutor.`);
    }
  };

  return (
    <AdminLayout currentScreen="adminteacher" onNavigate={onNavigate}>

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : teachers.length > 0 ? (
        teachers.map((teacher) => (
          <div className="admin-teacher-card" key={teacher.tutorId}>
            <div className="admin-teacher-top">
              <span className="admin-teacher-emoji">👨‍🏫</span>
              <div>
                <p className="admin-teacher-name">{teacher.fullName}</p>
                <p className="admin-teacher-subjects">{teacher.qualification} — {teacher.experience} yrs exp</p>
                <p className="admin-teacher-rating">Status: {teacher.status}</p>
              </div>
            </div>
            <div className="admin-teacher-actions">
              <button className="admin-btn-view" onClick={() => navigate(`/admin-tutor-detail/${teacher.tutorId}`)}>View Profile</button>
              <button className="admin-btn-approve" onClick={() => doAction("approve", teacher.tutorId, "Approve")}>Approve</button>
              <button className="admin-btn-reject" onClick={() => doAction("reject", teacher.tutorId, "Reject")}>Reject</button>
              <button className="admin-btn-block" onClick={() => doAction("block", teacher.tutorId, "Block")}>Block</button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No pending tutor approvals.</p>
      )}

    </AdminLayout>
  );
}

export default AdminTeacher;