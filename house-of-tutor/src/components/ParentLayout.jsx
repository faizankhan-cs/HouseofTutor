import React, { useState } from "react";
import "../App.css";

const parentInnerScreens = ["parentchilddetail", "parentchildcourses", "parentchildclasses", "parentchildprofile", "parentchildschedule", "parentchildtutors"];

function ParentLayout({ children, currentScreen, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isInner = parentInnerScreens.includes(currentScreen);

  return (
    <div className="admin-wrapper">

      {/* Header */}
      <div className="admin-header">
        {isInner ? (
          <span className="admin-close-btn" onClick={() => onNavigate("parentdashboard")}>✕</span>
        ) : (
          <span className="admin-hamburger" onClick={() => setMenuOpen(true)}>☰</span>
        )}
        <div className="admin-header-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>
      </div>

      {/* Sidebar - Only Logout */}
      {menuOpen && (
        <div className="admin-sidebar">
          <div className="admin-sidebar-close" onClick={() => setMenuOpen(false)}>✕</div>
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
          className={currentScreen === "parentdashboard" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("parentdashboard")}
        >
          <span className="admin-nav-icon">👨‍👩‍👧</span>
          <p className="admin-nav-label">Children</p>
        </div>
        <div
          className={currentScreen === "parentchildfee" ? "admin-nav-item active" : "admin-nav-item"}
          onClick={() => onNavigate("parentchildfee")}
        >
          <span className="admin-nav-icon">💰</span>
          <p className="admin-nav-label">Fees</p>
        </div>
      </div>

    </div>
  );
}

export default ParentLayout;
