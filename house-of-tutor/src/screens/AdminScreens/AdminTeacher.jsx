import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const teachers = [
  { name: "Mesam Abbas", subjects: "OOP, AP", rating: 4, emoji: "👨" },
  { name: "Faizan Shahid", subjects: "English, HCICG", rating: 3, emoji: "👦" },
  { name: "Maryam Bibi", subjects: "CN, PF", rating: 5, emoji: "👩" },
];

function AdminTeacher({ onNavigate }) {
  return (
    <AdminLayout currentScreen="adminteacher" onNavigate={onNavigate}>

      {teachers.map((teacher, index) => (
       <div className="admin-teacher-card" key={index} style={{borderTop: `4px solid ${index === 0 ? '#00897b' : index === 1 ? '#f5c842' : '#00897b'}`}}>
          <div className="admin-teacher-top">
            <span className="admin-teacher-emoji">{teacher.emoji}</span>
            <div>
              <p className="admin-teacher-name">{teacher.name}</p>
              <p className="admin-teacher-subjects">Subjects: {teacher.subjects}</p>
              <p className="admin-teacher-rating">
                Rating: {"⭐".repeat(teacher.rating)} ({teacher.rating})
              </p>
            </div>
          </div>
          <div className="admin-teacher-actions">
            <button className="admin-btn-view">View Profile</button>
            <button className="admin-btn-approve">Approve</button>
            <button className="admin-btn-reject">Reject</button>
            <button className="admin-btn-block">Block</button>
            <button className="admin-btn-remove">Remove</button>
          </div>
        </div>
      ))}

    </AdminLayout>
  );
}

export default AdminTeacher;