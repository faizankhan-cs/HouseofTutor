import React, { useState, useEffect } from "react";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherNotifications({ onNavigate }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_TUTOR}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      console.log("Notifications:", data); // remove after confirming
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId, action) => {
    const token = localStorage.getItem("token");
    const endpoint = action === "accept"
      ? `${API_TUTOR}/accept-re-and-pre-schedule-request/${requestId}`
      : `${API_TUTOR}/reject-re-and-pre-schedule-request/${requestId}`;

    try {
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchNotifications();
      } else {
        alert(data.message || "Action failed.");
      }
    } catch (err) {
      console.error("Action error:", err);
      alert("Something went wrong.");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toISOString().split("T")[0];
  };

  return (
    <TeacherLayout currentScreen="teacher-notifications" onNavigate={onNavigate}>
      <h2 className="tnf-title">Notifications</h2>

      {loading ? (
        <p className="tnf-empty">Loading...</p>
      ) : notifications.length === 0 ? (
        <p className="tnf-empty">No new notifications.</p>
      ) : (
        notifications.map((n) => (
          <div className="tnf-card" key={n.requestId}>
            <span className={`tnf-badge ${n.requestType === "Preschedule" ? "tnf-badge-pre" : "tnf-badge-re"}`}>
              {n.requestType}
            </span>

            <div className="tnf-row">
              <span className="tnf-label">Student</span>
              <span className="tnf-value">{n.studentName}</span>
            </div>
            <div className="tnf-row">
              <span className="tnf-label">Course</span>
              <span className="tnf-value">{n.courseTitle}</span>
            </div>
            <div className="tnf-row">
              <span className="tnf-label">Day</span>
              <span className="tnf-value">{n.day}</span>
            </div>
            <div className="tnf-row">
              <span className="tnf-label">Time</span>
              <span className="tnf-value">{n.time}</span>
            </div>
            <div className="tnf-row">
              <span className="tnf-label">Class Date</span>
              <span className="tnf-value">{formatDate(n.classDate)}</span>
            </div>

            <div className="tnf-divider" />

            <div className="tnf-actions">
              <button
                className="tnf-btn-accept"
                onClick={() => handleAction(n.requestId, "accept")}
              >
                Accept
              </button>
              <button
                className="tnf-btn-reject"
                onClick={() => handleAction(n.requestId, "reject")}
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </TeacherLayout>
  );
}

export default TeacherNotifications;