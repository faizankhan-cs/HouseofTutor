import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

function AdminDashboard({ onNavigate }) {
  return (
    <AdminLayout currentScreen="admindashboard" onNavigate={onNavigate}>

      <p className="admin-welcome">Welcome : Admin</p>

      <div className="admin-card">
        <span className="admin-card-emoji">👨‍🏫</span>
        <div>
          <p className="admin-card-title">Total Tutors</p>
          <p className="admin-card-count">1,250+</p>
        </div>
      </div>

      <div className="admin-card">
        <span className="admin-card-emoji">🎓</span>
        <div>
          <p className="admin-card-title">Total Students</p>
          <p className="admin-card-count">1,800+</p>
        </div>
      </div>

      <div className="admin-card">
        <span className="admin-card-emoji">🖥️</span>
        <div>
          <p className="admin-card-title">ALL CLASSES</p>
          <p className="admin-card-count">150</p>
        </div>
      </div>

      <div className="admin-card">
        <span className="admin-card-emoji">📚</span>
        <div>
          <p className="admin-card-title">Total Subjects</p>
          <p className="admin-card-count">42</p>
        </div>
      </div>

    </AdminLayout>
  );
}

export default AdminDashboard;