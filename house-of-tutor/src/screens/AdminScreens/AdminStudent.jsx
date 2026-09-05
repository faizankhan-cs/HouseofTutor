import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const students = [
  { name: "Hafsa Khan", semester: 6, emoji: "👧" },
  { name: "Usman Khan", semester: 8, emoji: "👦" },
  { name: "Eman Malik", semester: 7, emoji: "👧" },
  { name: "Laraib Malik", semester: 1, emoji: "👧" },
];

function AdminStudent({ onNavigate }) {
  return (
    <AdminLayout currentScreen="adminstudent" onNavigate={onNavigate}>

      {students.map((student, index) => (
        <div className="admin-student-card" key={index}>
          <div className="admin-student-top">
            <span className="admin-student-emoji">{student.emoji}</span>
            <div>
              <p className="admin-student-name">{student.name}</p>
              <p className="admin-student-semester">Semester: {student.semester}</p>
            </div>
          </div>
          <div className="admin-student-actions">
            <button className="admin-btn-view">View Profile</button>
            <button className="admin-btn-remove">Delete</button>
          </div>
        </div>
      ))}

    </AdminLayout>
  );
}

export default AdminStudent;