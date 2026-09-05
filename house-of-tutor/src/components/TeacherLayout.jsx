import React, { useState } from "react";
import "../App.css";

const teacherInnerScreens = ["teacher-allclasses", "teacher-feedback", "teacher-profile", "teacher-notifications"];

function TeacherLayout({ children, currentScreen, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isInner = teacherInnerScreens.includes(currentScreen);

  return (
    <div className="admin-wrapper">

      {/* Header */}
      <div className="admin-header">
        {isInner ? (
          <span className="admin-close-btn" onClick={() => onNavigate("tutor-dashboard")}>✕</span>
        ) : (
          <span className="admin-hamburger" onClick={() => setMenuOpen(true)}>☰</span>
        )}
        <div className="admin-header-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>
      </div>

      {/* Sidebar */}
      {menuOpen && (
        <div className="admin-sidebar">
          <div className="admin-sidebar-close" onClick={() => setMenuOpen(false)}>✕</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("teacher-notifications"); setMenuOpen(false); }}>NOTIFICATIONS</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("logout"); setMenuOpen(false); }}>LOGOUT</div>
          <div className="admin-sidebar-bottom"></div>
        </div>
      )}

      {/* Overlay */}
      {menuOpen && (
        <div className="admin-overlay" onClick={() => setMenuOpen(false)} />
      )}

      {/* Page Content */}
      <div className="admin-body">
        {children}
      </div>

      {/* Bottom Navigation */}
      <div className="admin-bottom-nav">
        <div
          className={currentScreen === "tutor-dashboard" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("tutor-dashboard")}
        >
          <span className="admin-nav-icon">📅</span>
          <p className="admin-nav-label">Schedule</p>
        </div>

        <div
          className={currentScreen === "teacher-request" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("teacher-request")}
        >
          <span className="admin-nav-icon">📋</span>
          <p className="admin-nav-label">Request</p>
        </div>

        <div
          className={currentScreen === "teacher-allclasses" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("teacher-allclasses")}
        >
          <span className="admin-nav-icon">👥</span>
          <p className="admin-nav-label">Classes</p>
        </div>

        <div
          className={currentScreen === "teacher-addsubject" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("teacher-addsubject")}
        >
          <span className="admin-nav-icon">📝</span>
          <p className="admin-nav-label">Add Subject</p>
        </div>
      </div>

    </div>
  );
}

export default TeacherLayout;