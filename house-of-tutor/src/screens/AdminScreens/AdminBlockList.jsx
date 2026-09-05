import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const blockedUsers = [
  { name: "Faizan Shahid", subject: "Mathematics", emoji: "👦" },
  { name: "Mesam Abbas", subject: "OOP", emoji: "👨" },
  { name: "Maryam Bibi", subject: "Software Engineering", emoji: "👧" },
  { name: "Ali", subject: "PF", emoji: "👦" },
];

function AdminBlockList({ onNavigate }) {
  return (
    <AdminLayout currentScreen="adminblocklist" onNavigate={onNavigate}>

      {blockedUsers.map((user, index) => (
        <div className="abl-card" key={index}>
          <div className="abl-top">
            <span className="abl-emoji">{user.emoji}</span>
            <div className="abl-info">
              <p className="abl-name">{user.name}</p>
              <p className="abl-subject">{user.subject}</p>
            </div>
          </div>
          <div className="abl-actions">
            <button className="abl-btn-restore">
              <span className="abl-btn-icon">🔄</span> Restore
            </button>
            <button className="abl-btn-delete">
              <span className="abl-btn-icon">🗑️</span> Delete Permanetly
            </button>
          </div>
        </div>
      ))}

    </AdminLayout>
  );
}

export default AdminBlockList;