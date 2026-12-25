import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoHomeOutline, IoClipboardOutline, IoPeopleOutline, IoAddCircleOutline,
  IoTodayOutline, IoStatsChartOutline, IoCloseCircleOutline, IoCheckmarkDoneOutline,
  IoTimeOutline, IoCashOutline, IoPersonOutline, IoNotificationsOutline, IoLogOutOutline,
  IoWarningOutline, IoBanOutline, IoPeopleCircleOutline, IoRefreshCircleOutline,
} from "react-icons/io5";
import ChangePasswordLink from "./ChangePasswordModal"; // [TASK-19]
import { API_TUTOR } from "../assets/config";
import ClassReminderPopup from "./ClassReminderPopup";
import { SERVER_BASE } from "../assets/config"; // [FRIEND-B2]
import ChatBadge from "./ChatBadge"; // [FRIEND-B8]
import { IoChatbubblesOutline, IoChatboxEllipsesOutline, IoSwapHorizontalOutline } from "react-icons/io5";

const navItems = [
  { key: "tutor-dashboard", label: "Schedule", icon: <IoHomeOutline /> },
  { key: "teacher-request", label: "Requests", icon: <IoClipboardOutline /> },
  { key: "teacher-todayclass", label: "Today's Classes", icon: <IoTodayOutline /> },
  { key: "teacher-allclasses", label: "All Classes", icon: <IoPeopleOutline /> },
  { key: "teacherstudentsoverview", label: "Students Overview", icon: <IoStatsChartOutline /> },
  { key: "teachermystudents", label: "My Students", icon: <IoPeopleOutline /> },
  { key: "teacherchat", label: <>Chat<ChatBadge /></>, icon: <IoChatbubblesOutline /> }, // [FRIEND-B8]
  { key: "teachergroups", label: "Groups", icon: <IoPeopleCircleOutline /> }, // [TASK-11: Group attendance]
  { key: "teacherassessments", label: "Assessments", icon: <IoClipboardOutline /> }, // [FRIEND-B7]
  { key: "teachermakeup", label: "Make-up Classes", icon: <IoRefreshCircleOutline /> }, // [TASK-13: Make-up class]
  { key: "teachercomplaints", label: "Complaints", icon: <IoChatboxEllipsesOutline /> },
  { key: "teacherreplacement", label: "Tutor Replacement", icon: <IoSwapHorizontalOutline /> }, // [MARYAM-M7]
  { key: "teacher-addsubject", label: "Add Subject", icon: <IoAddCircleOutline /> },
  { key: "teachercancelclasses", label: "Cancelled Classes", icon: <IoCloseCircleOutline /> },
  { key: "teachermarkcoursedone", label: "Mark Course Done", icon: <IoCheckmarkDoneOutline /> },
  { key: "teacherhistory", label: "History", icon: <IoTimeOutline /> },
  { key: "teacherpayment", label: "Payments", icon: <IoCashOutline /> },
  { key: "teacherearnings", label: "Earnings", icon: <IoStatsChartOutline /> }, // [FRIEND-B3]
  { key: "teacher-profile", label: "My Profile", icon: <IoPersonOutline /> },
];

function TeacherLayout({ children, currentScreen, onNavigate }) {
  const [badgeCount, setBadgeCount] = useState(0);

  const [tutorStatus, setTutorStatus] = useState(
    JSON.parse(localStorage.getItem("userData") || "null")?.roleData?.status
  );

  useEffect(() => {
    // Status in localStorage is a login-time snapshot; refresh it so admin approval shows without re-login
    const fetchStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_TUTOR}/my-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const status = res.data?.status;
        if (status) {
          setTutorStatus(status);
          const stored = JSON.parse(localStorage.getItem("userData") || "null");
          if (stored?.roleData) {
            stored.roleData.status = status;
            localStorage.setItem("userData", JSON.stringify(stored));
          }
        }
      } catch (err) {
        console.error("Tutor status error:", err);
      }
    };
    fetchStatus();

    // Bell = pending reschedule/preschedule requests + new booking requests.
    // Refreshed every 15 s so a new request shows up without reloading.
    const fetchBadge = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const [badgeRes, reqRes, leaveRes, newRes] = await Promise.all([
          axios.get(`${API_TUTOR}/notification-badge-count`, { headers }),
          axios.get(`${API_TUTOR}/my-requests`, { headers }).catch(() => null),
          axios.get(`${API_TUTOR}/leave-requests`, { headers }).catch(() => null), // [TASK-16]
          axios.get(`${SERVER_BASE}/api/Notification/unread-count?types=UpcomingClassReminder,ClassRescheduled,AccountRestoreApproved,AccountRestoreRejected`, { headers }).catch(() => null), // [FRIEND-B2]
        ]);
        const newBookings = Array.isArray(reqRes?.data?.data) ? reqRes.data.data.length : 0;
        setBadgeCount((badgeRes.data?.count || 0) + newBookings + (leaveRes?.data?.data?.length || 0) + (newRes?.data?.count || 0));
      } catch (err) {
        console.error("Notification badge error:", err);
      }
    };
    fetchBadge();
    const timer = setInterval(fetchBadge, 15000);
    const onFocus = () => fetchBadge();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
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
          <span className="app-topbar-title">Tutor Portal</span>
          <div
            className="app-bell-wrapper"
            onClick={() => onNavigate("teacher-notifications")}
          >
            <IoNotificationsOutline />
            {badgeCount > 0 && <span className="app-bell-badge">{badgeCount}</span>}
          </div>
        </div>

        {tutorStatus === "Pending" && (
          <div className="app-status-banner pending">
            <IoWarningOutline />
            Your tutor account is pending admin approval — you won't appear in student search or be able to accept requests until approved.
          </div>
        )}

        {tutorStatus === "Blocked" && (
          <div className="app-status-banner blocked">
            <IoBanOutline />
            Your tutor account has been blocked by admin.
          </div>
        )}

        <ClassReminderPopup />
        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default TeacherLayout;
