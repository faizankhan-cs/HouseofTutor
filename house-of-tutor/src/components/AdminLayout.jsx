import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoHomeOutline, IoSchoolOutline, IoPeopleOutline, IoBookOutline,
  IoListOutline, IoBanOutline, IoStarOutline, IoCashOutline,
  IoNotificationsOutline, IoLogOutOutline, IoHourglassOutline, IoLocationOutline,
  IoMegaphoneOutline, IoChatboxEllipsesOutline, IoSwapHorizontalOutline,
} from "react-icons/io5";
import ChangePasswordLink from "./ChangePasswordModal"; // [TASK-19]
import { API_ADMIN } from "../assets/config";

const navItems = [
  { key: "admindashboard", label: "Home", icon: <IoHomeOutline /> },
  { key: "adminapprovedtutors", label: "Tutors", icon: <IoSchoolOutline /> },
  { key: "adminteacher", label: "Pending Approvals", icon: <IoHourglassOutline /> },
  { key: "admintranscripts", label: "Transcripts", icon: <IoBookOutline /> }, // [FRIEND-B1]
  { key: "adminstudent", label: "Students", icon: <IoPeopleOutline /> },
  { key: "adminsubject", label: "Subjects", icon: <IoBookOutline /> },
  { key: "adminallclasses", label: "All Classes", icon: <IoListOutline /> },
  { key: "admintutorcourses", label: "Tutor Fees", icon: <IoCashOutline /> },
  { key: "adminpayments", label: "Payments", icon: <IoCashOutline /> }, // [FRIEND-B3]
  { key: "adminblocklist", label: "Blocked Tutors", icon: <IoBanOutline /> },
  { key: "adminblockedstudents", label: "Blocked Students", icon: <IoBanOutline /> },
  { key: "adminrestore", label: "Restore Requests", icon: <IoBanOutline /> }, // [FRIEND-B5]
  { key: "adminfeedback", label: "Feedback", icon: <IoStarOutline /> },
  { key: "adminacademics", label: "Academic Reports", icon: <IoBookOutline /> }, // [FRIEND-B7]
  { key: "adminvenues", label: "Venue Management", icon: <IoLocationOutline /> },
  { key: "adminannouncements", label: "Announcements", icon: <IoMegaphoneOutline /> }, // [TASK-20]
  { key: "admincomplaints", label: "Complaints", icon: <IoChatboxEllipsesOutline /> }, // [TASK-21]
  { key: "adminreplacement", label: "Tutor Replacement", icon: <IoSwapHorizontalOutline /> }, // [MARYAM-M7]
];

function AdminLayout({ children, currentScreen, onNavigate }) {
  const [badgeCount, setBadgeCount] = useState(0);

  useEffect(() => {
    const fetchBadge = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_ADMIN}/notification-count`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBadgeCount(res.data?.count || 0);
      } catch (err) {
        console.error("Notification badge error:", err);
      }
    };
    fetchBadge();
  }, [currentScreen]);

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
          <span className="app-topbar-title">Admin Portal</span>
          <div className="app-bell-wrapper" onClick={() => onNavigate("adminteacher")}>
            <IoNotificationsOutline />
            {badgeCount > 0 && <span className="app-bell-badge">{badgeCount}</span>}
          </div>
        </div>

        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
