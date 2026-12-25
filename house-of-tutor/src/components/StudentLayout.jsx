import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoHomeOutline, IoAddCircleOutline, IoBookOutline, IoSchoolOutline,
  IoPersonOutline, IoTimeOutline, IoNotificationsOutline, IoLogOutOutline,
  IoCashOutline, IoPeopleOutline, IoPeopleCircleOutline, IoCheckmarkDoneOutline,
  IoDocumentTextOutline, IoChatboxEllipsesOutline, IoSwapHorizontalOutline,
} from "react-icons/io5";
import ChangePasswordLink from "./ChangePasswordModal"; // [TASK-19]
import { API_STUDENT } from "../assets/config";
import { getSeenUpdates, updateKey, lowAttendanceWarnings } from "./bookingUpdates";
import ClassReminderPopup from "./ClassReminderPopup";
import { SERVER_BASE } from "../assets/config"; // [FRIEND-B2]
import ChatBadge from "./ChatBadge"; // [FRIEND-B8]
import { IoChatbubblesOutline } from "react-icons/io5";

const navItems = [
  { key: "studentdashboard", label: "Schedule", icon: <IoHomeOutline /> },
  { key: "student-addsubject", label: "Add Courses", icon: <IoAddCircleOutline /> },
  { key: "studentcourses", label: "Courses", icon: <IoBookOutline /> },
  { key: "studentclasses", label: "Classes", icon: <IoSchoolOutline /> },
  { key: "mytutor", label: "My Tutor", icon: <IoSchoolOutline /> },
  { key: "studenttoptutors", label: "Top Tutors", icon: <IoPeopleOutline /> }, // [FRIEND-B1]
  { key: "studenthistory", label: "History", icon: <IoTimeOutline /> },
  { key: "studenttoday", label: "Today's Classes", icon: <IoTimeOutline /> }, // [MESAM]
  { key: "studentattendance", label: "Attendance", icon: <IoCheckmarkDoneOutline /> }, // [TASK-12: Attendance view]
  { key: "studentassessments", label: "Assessments", icon: <IoDocumentTextOutline /> }, // [FRIEND-B7]
  { key: "studentprogress", label: "Progress Report", icon: <IoDocumentTextOutline /> },
  { key: "studentchat", label: <>Chat<ChatBadge /></>, icon: <IoChatbubblesOutline /> }, // [FRIEND-B8]
  { key: "studentfriends", label: "My Friends", icon: <IoPeopleOutline /> },
  { key: "studentstudygroups", label: "Study Groups", icon: <IoPeopleCircleOutline /> },
  { key: "studentcomplaints", label: "Complaints", icon: <IoChatboxEllipsesOutline /> }, // [TASK-21]
  { key: "studentreplacement", label: "Change Tutor", icon: <IoSwapHorizontalOutline /> }, // [MARYAM-M7]
  { key: "studentfee", label: "Fee & Payments", icon: <IoCashOutline /> },
  { key: "studentprofile", label: "My Profile", icon: <IoPersonOutline /> },
];

function StudentLayout({ children, currentScreen, onNavigate }) {
  const [badgeCount, setBadgeCount] = useState(0);

  useEffect(() => {
    // Bell = pending reschedule/preschedule requests + booking decisions
    // (accepted / rejected / expired) the student has not looked at yet.
    // Refreshed every 15 s so a tutor's answer shows up without reloading.
    const fetchBadge = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const [badgeRes, updRes, makeUpRes, attRes, newRes] = await Promise.all([
          axios.get(`${API_STUDENT}/notification-badge-count`, { headers }),
          axios.get(`${API_STUDENT}/request-updates`, { headers }).catch(() => null),
          axios.get(`${API_STUDENT}/makeup-classes`, { headers }).catch(() => null), // [TASK-13]
          axios.get(`${API_STUDENT}/my-attendance`, { headers }).catch(() => null), // [TASK-15]
          axios.get(`${SERVER_BASE}/api/Notification/unread-count?types=UpcomingClassReminder,ClassRescheduled,AccountRestoreApproved,AccountRestoreRejected`, { headers }).catch(() => null), // [FRIEND-B2]
        ]);
        const seen = getSeenUpdates();
        const unseen = [...(updRes?.data?.updates || []), ...(makeUpRes?.data?.classes || []), ...lowAttendanceWarnings(attRes?.data)].filter(
          (u) => !seen.includes(updateKey(u))
        ).length;
        setBadgeCount((badgeRes.data?.count || 0) + unseen + (newRes?.data?.count || 0));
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
          <span className="app-topbar-title">Student Portal</span>
          <div
            className="app-bell-wrapper"
            onClick={() => onNavigate("studentnotifications")}
          >
            <IoNotificationsOutline />
            {badgeCount > 0 && <span className="app-bell-badge">{badgeCount}</span>}
          </div>
        </div>

        <ClassReminderPopup />
        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default StudentLayout;
