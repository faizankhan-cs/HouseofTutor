import React, { useState } from "react";
import "../App.css";

// Screens that should show a back button instead of a hamburger menu
const studentInnerScreens = ["findtutor", "studentprofile", "mytutor", "studenthistory", "studentnotifications"];

function StudentLayout({ children, currentScreen, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isInner = studentInnerScreens.includes(currentScreen);

  return (
    <div className="admin-wrapper">

      {/* Header */}
      <div className="admin-header">
        {isInner ? (
          <span className="admin-close-btn" onClick={() => onNavigate("studentdashboard")}>✕</span>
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
          <div className="admin-sidebar-item" onClick={() => { onNavigate("studentprofile"); setMenuOpen(false); }}>MY PROFILE</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("mytutor"); setMenuOpen(false); }}>MY TUTOR</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("studenthistory"); setMenuOpen(false); }}>HISTORY</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("studentnotifications"); setMenuOpen(false); }}>NOTIFICATIONS</div>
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

      {/* Bottom Navigation - Updated with 4 Items */}
      <div className="admin-bottom-nav">
        {/* 1. Schedule */}
        <div
          className={currentScreen === "studentdashboard" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("studentdashboard")}
        >
          <span className="admin-nav-icon">📅</span>
          <p className="admin-nav-label">Schedule</p>
        </div>
        
        {/* 2. Add Courses */}
        <div
          className={currentScreen === "student-addsubject" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("student-addsubject")}
        >
          <span className="admin-nav-icon">➕</span>
          <p className="admin-nav-label">Add Courses</p>
        </div>

        {/* 3. My Courses */}
        <div
          className={currentScreen === "studentcourses" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("studentcourses")}
        >
          <span className="admin-nav-icon">📚</span>
          <p className="admin-nav-label">Courses</p>
        </div>

        {/* 4. Student Classes */}
        <div
          className={currentScreen === "studentclasses" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("studentclasses")}
        >
          <span className="admin-nav-icon">🎓</span>
          <p className="admin-nav-label">Classes</p>
        </div>
      </div>

    </div>
  );
}

export default StudentLayout;