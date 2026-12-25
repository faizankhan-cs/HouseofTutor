import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  IoArrowBack, IoPersonOutline, IoBookOutline, IoSchoolOutline, IoCalendarOutline,
  IoCashOutline, IoLogOutOutline, IoCheckmarkDoneOutline,
} from "react-icons/io5";
import ChangePasswordLink from "./ChangePasswordModal"; // [TASK-19]
import { API_PARENT } from "../assets/config";

// Sidebar layout for everything a parent sees about ONE child.
function ChildLayout({ children, studentId, currentScreen, onNavigate }) {
  const navigate = useNavigate();
  const [childName, setChildName] = useState("");

  useEffect(() => {
    const fetchName = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_PARENT}/child-profile/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setChildName(res.data?.fullName || "");
      } catch (err) {
        console.error("Child name error:", err);
      }
    };
    if (studentId) fetchName();
  }, [studentId]);

  const navItems = [
    { key: "childprofile", label: "Profile", icon: <IoPersonOutline />, path: `/parent-child-profile/${studentId}` },
    { key: "childcourses", label: "Courses", icon: <IoBookOutline />, path: `/parent-child-courses/${studentId}` },
    { key: "childtutors", label: "Tutors", icon: <IoSchoolOutline />, path: `/parent-child-tutors/${studentId}` },
    { key: "childschedule", label: "Full Schedule", icon: <IoCalendarOutline />, path: `/parent-child-schedule/${studentId}` },
  { key: "childattendance", label: "Attendance", icon: <IoCheckmarkDoneOutline />, path: `/parent-child-attendance/${studentId}` }, // [TASK-12: Attendance view]
    { key: "childprogress", label: "Progress", icon: <IoBookOutline />, path: `/parent-child-progress/${studentId}` }, // [FRIEND-B7]
    { key: "childfee", label: "Fee", icon: <IoCashOutline />, path: `/parent-child-fee/${studentId}` },
  ];

  const initials = childName
    ? childName.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("")
    : "?";

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-sidebar-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
          <span>House of Tutor</span>
        </div>

        <div className="chl-back" onClick={() => onNavigate("parentdashboard")}>
          <IoArrowBack /> My Children
        </div>

        <div className="chl-child">
          <div className="chl-avatar">{initials}</div>
          <div className="chl-child-text">
            <span className="chl-child-name">{childName || "Loading..."}</span>
            <span className="chl-child-role">Student</span>
          </div>
        </div>

        <nav className="app-sidebar-nav">
          {navItems.map((item) => (
            <div
              key={item.key}
              className={`app-sidebar-link ${currentScreen === item.key ? "active" : ""}`}
              onClick={() => navigate(item.path)}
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
          <span className="app-topbar-title">
            Parent Portal{childName ? ` · ${childName}` : ""}
          </span>
        </div>

        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default ChildLayout;
