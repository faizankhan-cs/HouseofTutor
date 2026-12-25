import React, { useEffect, useState } from "react";
import axios from "axios";
import { IoMailOutline, IoCallOutline, IoCardOutline, IoLocationOutline, IoCloseCircleOutline, IoBanOutline } from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const STUDENT_AVATAR = "https://cdn-icons-png.flaticon.com/512/3135/3135810.png";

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
    if (!await confirmDialog("Are you sure you want to block this student?")) return;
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
    if (!await confirmDialog("Are you sure you want to reject this student?")) return;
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

      <div className="admin-title-row">
        <h2 className="scl-title" style={{ margin: 0 }}>All Students</h2>
        {!loading && students.length > 0 && (
          <span className="admin-total-badge">{students.length} Total</span>
        )}
      </div>

      {loading ? (
        <p className="loader">Loading students...</p>
      ) : students.length > 0 ? (
        students.map((student) => (
          <div className="admin-student-card" key={student.id}>
            <div className="admin-student-top">
              <img className="admin-student-avatar" src={STUDENT_AVATAR} alt="" />
              <div>
                <p className="admin-student-name">{student.fullName}</p>
                <span className="admin-status-pill approved">
                  <span className="dot"></span> {student.status || "Active"}
                </span>
              </div>
            </div>

            <div className="admin-detail-grid">
              <div className="admin-detail-item"><IoMailOutline /><span>{student.email || "Not Available"}</span></div>
              <div className="admin-detail-item"><IoCallOutline /><span>{student.phone || "Not Available"}</span></div>
              <div className="admin-detail-item"><IoCardOutline /><span>CNIC: {student.cnic || "Not Available"}</span></div>
              <div className="admin-detail-item"><IoLocationOutline /><span>{student.location || "Not Available"}</span></div>
            </div>

            <div className="admin-student-actions">
              <button className="admin-btn-ghost" onClick={() => rejectStudent(student.id)}>
                <IoCloseCircleOutline /> Reject
              </button>
              <button className="admin-btn-outline-block" onClick={() => blockStudent(student.id)}>
                <IoBanOutline /> Block Account
              </button>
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