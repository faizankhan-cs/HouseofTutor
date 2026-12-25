import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoShieldOutline,
  IoSettingsOutline,
  IoMailOutline,
  IoCallOutline,
  IoCardOutline,
  IoLocationOutline,
  IoCopyOutline,
  IoRefreshOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const getInitials = (name) => {
  if (!name) return "S";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

function AdminBlockedStudents({ onNavigate }) {
  const [blockedStudents, setBlockedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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
    if (!await confirmDialog("Restore this student's account?")) return;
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

  const copyToClipboard = (value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
  };

  const filteredStudents = blockedStudents.filter((student) => {
    const q = search.toLowerCase();
    return (
      student.fullName?.toLowerCase().includes(q) ||
      String(student.studentId ?? "").includes(q) ||
      student.phone?.toLowerCase().includes(q) ||
      student.cnic?.toLowerCase().includes(q) ||
      student.email?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout currentScreen="adminblockedstudents" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Blocked Students</h2>
        <p className="admin-subject-subtitle">Account Access Management</p>
      </div>

      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search by name, ID, phone, CNIC or email..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {!loading && (
        <span className="abl-total-badge">
          <IoShieldOutline /> {blockedStudents.length} Total Blocked
        </span>
      )}

      {loading ? (
        <p className="loader">Loading blocked students...</p>
      ) : filteredStudents.length > 0 ? (
        filteredStudents.map((student) => (
          <div className="abl-card" key={student.studentId}>
            <div className="abl-top">
              <div className="abl-identity">
                <span className="abl-avatar">{getInitials(student.fullName)}</span>
                <div>
                  <p className="abl-name">{student.fullName}</p>
                  <span className="abl-id-row">
                    <IoSettingsOutline /> ID: {student.studentId}
                  </span>
                </div>
              </div>
              <span className="admin-status-pill blocked">
                <span className="dot"></span> Blocked
              </span>
            </div>

            <div className="abl-detail-list">
              <div className="abl-detail-box">
                <span className="abl-detail-icon email"><IoMailOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Email Address</div>
                  <div className="abl-detail-value">{student.email || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(student.email)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon phone"><IoCallOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Phone Number</div>
                  <div className="abl-detail-value">{student.phone || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(student.phone)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon cnic"><IoCardOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">CNIC</div>
                  <div className="abl-detail-value">{student.cnic || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(student.cnic)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon location"><IoLocationOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Location / Address</div>
                  <div className="abl-detail-value">{student.location || "Not Available"}</div>
                </div>
              </div>
            </div>

            <button className="abl-btn-restore" onClick={() => restoreStudent(student.studentId)}>
              <IoRefreshOutline /> Restore Student
            </button>
          </div>
        ))
      ) : (
        <p className="no-data">No blocked students.</p>
      )}

    </AdminLayout>
  );
}

export default AdminBlockedStudents;
