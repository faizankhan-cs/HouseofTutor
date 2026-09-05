import React, { useState } from "react";
import "../App.css";

const innerScreens = ["adminallclasses", "adminblocklist", "adminblockedstudents", "adminfeedback", "admintutorcourses", "admintutordetail"];

function AdminLayout({ children, currentScreen, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isInner = innerScreens.includes(currentScreen);

  return (
    <div className="admin-wrapper">

      {/* Header */}
      <div className="admin-header">
        {isInner ? (
          <span className="admin-close-btn" onClick={() => onNavigate("admindashboard")}>✕</span>
        ) : (
          <span className="admin-hamburger" onClick={() => setMenuOpen(true)}>☰</span>
        )}
        <div className="admin-header-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
          {/* <p className="admin-header-logo-text">House of Tutor</p> */}
        </div>
      </div>

      {/* Sidebar */}
      {menuOpen && (
        <div className="admin-sidebar">
          <div className="admin-sidebar-close" onClick={() => setMenuOpen(false)}>✕</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("adminallclasses"); setMenuOpen(false); }}>ALL CLASSES</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("adminblocklist"); setMenuOpen(false); }}>BLOCKED TUTORS</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("adminblockedstudents"); setMenuOpen(false); }}>BLOCKED STUDENTS</div>
          <div className="admin-sidebar-item" onClick={() => { onNavigate("admintutorcourses"); setMenuOpen(false); }}>TUTOR RATES</div>
         <div className="admin-sidebar-item" onClick={() => { onNavigate("adminfeedback"); setMenuOpen(false); }}>FEEDBACK</div>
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
          className={currentScreen === "admindashboard" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("admindashboard")}
        >
          <span className="admin-nav-icon">🏠</span>
          <p className="admin-nav-label">Home</p>
        </div>
        <div
          className={currentScreen === "adminteacher" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("adminteacher")}
        >
          <span className="admin-nav-icon">👨‍🏫</span>
          <p className="admin-nav-label">Teacher</p>
        </div>
        <div
          className={currentScreen === "adminstudent" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("adminstudent")}
        >
          <span className="admin-nav-icon">🎓</span>
          <p className="admin-nav-label">Student</p>
        </div>
        <div
          className={currentScreen === "adminsubject" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("adminsubject")}
        >
          <span className="admin-nav-icon">📖</span>
          <p className="admin-nav-label">Subject</p>
        </div>
      </div>

    </div>
  );
}

export default AdminLayout;