import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoSchoolOutline, IoPeopleOutline, IoListOutline, IoBookOutline,
  IoPersonAddOutline, IoAddCircleOutline, IoArrowForward,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminDashboard({ onNavigate }) {
  const [stats, setStats] = useState({ totalTutors: 0, totalStudents: 0, totalClasses: 0, totalSubjects: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_ADMIN}/dashboard`);
      setStats(response.data || {});
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const tiles = [
    { label: "Total Tutors", value: stats.totalTutors, icon: <IoSchoolOutline />, onClick: () => onNavigate("adminapprovedtutors") },
    { label: "Total Students", value: stats.totalStudents, icon: <IoPeopleOutline />, onClick: () => onNavigate("adminstudent") },
    { label: "All Classes", value: stats.totalClasses, icon: <IoListOutline />, onClick: () => onNavigate("adminallclasses") },
    { label: "Total Subjects", value: stats.totalSubjects, icon: <IoBookOutline />, onClick: () => onNavigate("adminsubject") },
  ];

  return (
    <AdminLayout currentScreen="admindashboard" onNavigate={onNavigate}>
      <p className="ds-eyebrow">Dashboard Overview</p>
      <h2 className="scl-title" style={{ marginTop: 0 }}>Welcome back, Admin 👋</h2>

      {loading ? (
        <p className="loader">Loading dashboard...</p>
      ) : (
        <>
          <div className="ds-stat-grid">
            {tiles.map((tile) => (
              <div className="ds-stat-tile" key={tile.label} style={{ cursor: "pointer" }} onClick={tile.onClick}>
                <div className="ds-stat-tile-top">
                  <span className="ds-icon-badge">{tile.icon}</span>
                  <IoArrowForward color="#94a3b8" />
                </div>
                <span className="ds-stat-value">{tile.value}</span>
                <span className="ds-stat-label">{tile.label}</span>
              </div>
            ))}
          </div>

          <h3 style={{ fontSize: "18px", fontWeight: 800, color: "var(--ds-text)", marginBottom: "16px" }}>
            Quick Management
          </h3>
          <div className="ds-stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div className="ds-card" style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer" }} onClick={() => onNavigate("adminteacher")}>
              <span className="ds-icon-badge"><IoPersonAddOutline /></span>
              <span style={{ fontWeight: 700, color: "var(--ds-text)" }}>Approve Tutors</span>
            </div>
            <div className="ds-card" style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer" }} onClick={() => onNavigate("adminsubject")}>
              <span className="ds-icon-badge"><IoAddCircleOutline /></span>
              <span style={{ fontWeight: 700, color: "var(--ds-text)" }}>Add Subjects</span>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default AdminDashboard;
