import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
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

  return (
    <AdminLayout currentScreen="admindashboard" onNavigate={onNavigate}>

      <p className="admin-welcome">Welcome : Admin</p>

      {loading ? (
        <p className="loader">Loading dashboard...</p>
      ) : (
        <>
          <div className="admin-card">
            <span className="admin-card-emoji">👨‍🏫</span>
            <div>
              <p className="admin-card-title">Total Tutors</p>
              <p className="admin-card-count">{stats.totalTutors}</p>
            </div>
          </div>

          <div className="admin-card">
            <span className="admin-card-emoji">🎓</span>
            <div>
              <p className="admin-card-title">Total Students</p>
              <p className="admin-card-count">{stats.totalStudents}</p>
            </div>
          </div>

          <div className="admin-card">
            <span className="admin-card-emoji">🖥️</span>
            <div>
              <p className="admin-card-title">ALL CLASSES</p>
              <p className="admin-card-count">{stats.totalClasses}</p>
            </div>
          </div>

          <div className="admin-card">
            <span className="admin-card-emoji">📚</span>
            <div>
              <p className="admin-card-title">Total Subjects</p>
              <p className="admin-card-count">{stats.totalSubjects}</p>
            </div>
          </div>
        </>
      )}

    </AdminLayout>
  );
}

export default AdminDashboard;