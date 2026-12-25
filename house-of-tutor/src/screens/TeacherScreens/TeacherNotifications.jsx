import React, { useState, useEffect } from "react";
import TeacherLayout from "../../components/TeacherLayout";
import Announcements from "../../components/Announcements"; // [TASK-20]
import { API_TUTOR } from "../../assets/config";
import UpdatesList from "../../components/UpdatesList"; // [FRIEND-B2]

function TeacherNotifications({ onNavigate }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]); // new booking requests waiting for an answer

  const [leaves, setLeaves] = useState([]); // [TASK-16: Leave request]

  useEffect(() => {
    fetchNotifications();
    fetchBookings();
    fetchLeaves();
  }, []);

  // [TASK-16]
  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_TUTOR}/leave-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLeaves(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error("Error fetching leave requests:", err);
    }
  };

  const decideLeave = async (requestId, approve) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_TUTOR}/decide-leave/${requestId}?approve=${approve}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      alert(data.message || "Done.");
      fetchLeaves();
    } catch (err) {
      console.error("Leave decision error:", err);
      alert("Something went wrong.");
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_TUTOR}/my-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBookings(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error("Error fetching booking requests:", err);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString("en-GB", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_TUTOR}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotifications(Array.isArray(data?.notifications) ? data.notifications : Array.isArray(data) ? data : []);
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
      <Announcements />
      <UpdatesList />

      {bookings.length > 0 && (
        <div className="bku-section">
          <div className="bku-section-head">
            <h3 className="bku-section-title">New booking requests</h3>
            <span className="bku-count">{bookings.length}</span>
          </div>
          <div className="tdc-table-wrap bku-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Course</th>
                  <th>Requested Slot</th>
                  <th>Received</th>
                  <th>Respond By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.request_id}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">
                          {(b.student_name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("")}
                        </div>
                        <span className="tdc-name">{b.student_name}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{b.course_name}</td>
                    <td className="tdc-nowrap">{[b.day, b.time].filter(Boolean).join(" · ") || "N/A"}</td>
                    <td className="tdc-nowrap">{formatDateTime(b.request_date)}</td>
                    <td className="tdc-nowrap">{formatDateTime(b.response_deadline)}</td>
                    <td className="tdc-nowrap">
                      <button className="tdc-btn tdc-btn-primary" onClick={() => onNavigate("teacher-request")}>
                        Review request
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* [TASK-16: Leave request] */}
      {leaves.length > 0 && (
        <div className="bku-section">
          <div className="bku-section-head">
            <h3 className="bku-section-title">Leave requests</h3>
            <span className="bku-count">{leaves.length}</span>
          </div>
          <div className="tdc-table-wrap bku-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Course</th>
                  <th>Class</th>
                  <th className="tdc-col-left">Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.requestId}>
                    <td className="tdc-col-left tdc-strong">{l.studentName}</td>
                    <td>{l.courseTitle}</td>
                    <td className="tdc-nowrap">{l.date} · {l.day} {l.time}</td>
                    <td className="tdc-col-left">{l.reason}</td>
                    <td className="tdc-nowrap">
                      <div className="tdc-actions">
                        <button className="tdc-btn tdc-btn-primary" onClick={() => decideLeave(l.requestId, true)}>Approve</button>
                        <button className="tdc-btn tdc-btn-danger" onClick={() => decideLeave(l.requestId, false)}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {loading ? (
        <p className="tnf-empty">Loading...</p>
      ) : notifications.length === 0 ? (
        bookings.length === 0 && leaves.length === 0 && <p className="tnf-empty">No new notifications.</p>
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