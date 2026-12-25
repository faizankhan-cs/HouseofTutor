import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoBookOutline,
  IoSchoolOutline,
  IoPersonOutline,
  IoCalendarOutline,
  IoCheckmarkCircleOutline,
  IoTimeOutline,
  IoCloseCircleOutline,
  IoHelpCircleOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function getStatusStyle(status) {
  if (status === "Accepted" || status === "Complete") {
    return { className: "aac-status-green", icon: <IoCheckmarkCircleOutline /> };
  }
  if (status === "Pending" || status === "RequestedByStudent" || status === "RequestedByTutor") {
    return { className: "aac-status-amber", icon: <IoTimeOutline /> };
  }
  if (status === "Cancelled" || status === "Rejected") {
    return { className: "aac-status-red", icon: <IoCloseCircleOutline /> };
  }
  return { className: "aac-status-gray", icon: <IoHelpCircleOutline /> };
}

function getBorderColor(status) {
  const style = getStatusStyle(status).className;
  if (style === "aac-status-green") return "#00897b";
  if (style === "aac-status-amber") return "#e0a800";
  if (style === "aac-status-red") return "#dc2626";
  return "#94a3b8";
}

const FILTERS = ["All", "Pending", "Completed"];

function AdminAllClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch classes error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch =
      cls.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      cls.tutorName?.toLowerCase().includes(search.toLowerCase()) ||
      cls.subjectName?.toLowerCase().includes(search.toLowerCase());

    let matchesStatus = true;
    if (statusFilter === "Pending") matchesStatus = cls.status === "Pending";
    else if (statusFilter === "Completed") matchesStatus = cls.status === "Complete";

    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout currentScreen="adminallclasses" onNavigate={onNavigate}>

      <div className="admin-title-row">
        <div>
          <h2 className="admin-subject-title" style={{ marginBottom: 4 }}>Class Management</h2>
          <p className="admin-subject-subtitle" style={{ marginTop: 0 }}>
            Overview of scheduled and active sessions
          </p>
        </div>
        {!loading && (
          <span className="aac-total-badge">{classes.length} Total</span>
        )}
      </div>

      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search by student, tutor, or subject..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="aac-filter-row">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`aac-filter-pill ${statusFilter === f ? "active" : ""}`}
            onClick={() => setStatusFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="loader">Loading classes...</p>
      ) : filteredClasses.length > 0 ? (
        filteredClasses.map((cls) => {
          const statusStyle = getStatusStyle(cls.status);
          return (
            <div
              className="aac-card"
              key={cls.id}
              style={{ borderLeft: `4px solid ${getBorderColor(cls.status)}` }}
            >
              <div className="aac-top">
                <div className="aac-subject-row">
                  <span className="aac-subject-icon"><IoBookOutline /></span>
                  <span className="aac-subject">{cls.subjectName}</span>
                </div>
                <div className={`aac-status ${statusStyle.className}`}>
                  {statusStyle.icon}
                  {cls.status}
                </div>
              </div>

              <div className="aac-info-row">
                <IoSchoolOutline />
                Student: <b>{cls.studentName}</b>
              </div>
              <div className="aac-info-row">
                <IoPersonOutline />
                Tutor: <b>{cls.tutorName}</b>
              </div>

              <hr className="aac-divider" />

              <div className="aac-date-row">
                <IoCalendarOutline />
                {cls.classTime ? new Date(cls.classTime).toLocaleString() : "N/A"}
              </div>
            </div>
          );
        })
      ) : (
        <p className="no-data">No classes found.</p>
      )}

    </AdminLayout>
  );
}

export default AdminAllClasses;
