import React from "react";
import { IoPeopleOutline, IoCashOutline, IoLogOutOutline, IoChatboxEllipsesOutline } from "react-icons/io5";
import ChangePasswordLink from "./ChangePasswordModal"; // [TASK-19]

const navItems = [
  { key: "parentdashboard", label: "My Children", icon: <IoPeopleOutline /> },
  { key: "parentchildfee", label: "Fees", icon: <IoCashOutline /> },
  { key: "parentcomplaints", label: "Complaints", icon: <IoChatboxEllipsesOutline /> }, // [TASK-21]
];

function ParentLayout({ children, currentScreen, onNavigate }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-sidebar-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
          <span>House of Tutor</span>
        </div>

        <nav className="app-sidebar-nav">
          {navItems.map((item) => (
            <div
              key={item.key}
              className={`app-sidebar-link ${currentScreen === item.key ? "active" : ""}`}
              onClick={() => onNavigate(item.key)}
            >
              <span className="app-sidebar-icon">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </nav>

        <div className="app-sidebar-footer">
          <ChangePasswordLink /> {/* [TASK-19] */}
          <div className="app-logout-link" onClick={() => onNavigate("logout")}>
            <IoLogOutOutline className="app-sidebar-icon" />
            Logout
          </div>
        </div>
      </aside>

      <main className="app-main">
        <div className="app-topbar">
          <span className="app-topbar-title">Parent Portal</span>
        </div>

        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default ParentLayout;
