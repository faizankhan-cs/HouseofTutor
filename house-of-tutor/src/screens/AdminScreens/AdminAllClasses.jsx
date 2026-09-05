import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const classes = [
  { student: "Ali Hussain", subject: "OOP", tutor: "Manan Rana", date: "Oct 12 | 10:00AM", status: "Pending" },
  { student: "Umair Khokhar", subject: "DSA", tutor: "Mesam Abbas", date: "Oct 12 | 10:00AM", status: "Cancelled" },
  { student: "Usaid ur Rehman", subject: "AA", tutor: "Laiba Batool", date: "Oct 12 | 10:00AM", status: "Completed" },
  { student: "Zaryab Babar", subject: "CA", tutor: "Rimsha Abbasi", date: "Oct 12 | 10:00AM", status: "Cancelled" },
  { student: "Usman Hayat", subject: "PF", tutor: "Dur e Fishan", date: "Oct 12 | 10:00AM", status: "Pending" },
];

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
  return (
    <AdminLayout currentScreen="adminallclasses" onNavigate={onNavigate}>

      {classes.map((cls, index) => (
        <div
          className="aac-card"
          key={index}
          style={{ borderLeft: `4px solid ${getBorderColor(cls.status)}` }}
        >
          <div className="aac-top">
            <div className="aac-left">
              <p className="aac-student">{cls.student}</p>
              <p className="aac-tutor">Tutor: {cls.tutor}</p>
            </div>
            <div className="aac-right">
              <p className="aac-subject">{cls.subject}</p>
              <p className="aac-date">{cls.date}</p>
            </div>
            <div className={getStatusClass(cls.status)}>
              <span className={getStatusDot(cls.status)}></span>
              {cls.status}
            </div>
          </div>
        </div>
      ))}

    </AdminLayout>
  );
}

export default AdminAllClasses;