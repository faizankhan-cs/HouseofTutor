import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const subjects = [
  "Mathematics",
  "Physics",
  "Computer Network",
  "Operating System",
  "Web Technology",
];

function AdminSubject({ onNavigate }) {
  return (
    <AdminLayout currentScreen="adminsubject" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Subjects</h2>
        <p className="admin-subject-subtitle">Manage your curriculum and categories</p>
      </div>

      {subjects.map((subject, index) => (
        <div className="admin-subject-row" key={index}>
          <p className="admin-subject-name">{subject}</p>
          <div className="admin-subject-actions">
            <span className="admin-subject-edit">✏️</span>
            <span className="admin-subject-delete">🗑️</span>
          </div>
        </div>
      ))}

      <div className="admin-subject-add-row">
        <button className="admin-subject-add-btn">+ Add Subject</button>
      </div>

    </AdminLayout>
  );
}

export default AdminSubject;