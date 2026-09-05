import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function getStatusClass(status) {
  if (status === "Pending") return "aac-status aac-status-pending";
  if (status === "Cancelled") return "aac-status aac-status-cancelled";
  if (status === "Completed") return "aac-status aac-status-completed";
  return "aac-status";
}

function getStatusDot(status) {
  if (status === "Pending") return "aac-dot aac-dot-pending";
  if (status === "Cancelled") return "aac-dot aac-dot-cancelled";
  if (status === "Completed") return "aac-dot aac-dot-completed";
  return "aac-dot";
}

function getBorderColor(status) {
  if (status === "Pending") return "#e74c3c";
  if (status === "Cancelled") return "#f39c12";
  if (status === "Completed") return "#00897b";
  return "#ccc";
}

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
    const matchesStatus = statusFilter === "All" || cls.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout currentScreen="adminallclasses" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <input
          type="text"
          className="td-modal-input"
          placeholder="Search by student, tutor, or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: "8px" }}
        />
        <select
          className="td-modal-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Complete">Complete</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="loader">Loading classes...</p>
      ) : filteredClasses.length > 0 ? (
        filteredClasses.map((cls) => (
          <div
            className="aac-card"
            key={cls.id}
            style={{ borderLeft: `4px solid ${getBorderColor(cls.status)}` }}
          >
            <div className="aac-top">
              <div className="aac-left">
                <p className="aac-student">{cls.studentName}</p>
                <p className="aac-tutor">Tutor: {cls.tutorName}</p>
              </div>
              <div className="aac-right">
                <p className="aac-subject">{cls.subjectName}</p>
                <p className="aac-date">{cls.classTime ? new Date(cls.classTime).toLocaleString() : "N/A"}</p>
              </div>
              <div className={getStatusClass(cls.status)}>
                <span className={getStatusDot(cls.status)}></span>
                {cls.status}
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No classes found.</p>
      )}

    </AdminLayout>
  );
}

export default AdminAllClasses;