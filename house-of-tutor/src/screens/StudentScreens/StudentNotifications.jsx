import React, { useEffect, useState } from "react";
import {
  IoNotificationsOutline, IoRepeat, IoPlaySkipBack, IoTimeOutline, IoCheckmarkCircle, IoCloseCircle,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import Announcements from "../../components/Announcements"; // [TASK-20]
import { API_STUDENT } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";
import { markUpdatesSeen, lowAttendanceWarnings } from "../../components/bookingUpdates";
import UpdatesList from "../../components/UpdatesList"; // [FRIEND-B2]

// Backend sometimes answers with plain text instead of JSON; keep the real message.
const readBody = async (response) => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

function StudentNotifications({ onNavigate }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [originalClasses, setOriginalClasses] = useState({}); // request_id -> class, to show the original day/time

  const [updates, setUpdates] = useState([]); // booking decisions: Accepted / Rejected / Expired

  const [makeUps, setMakeUps] = useState([]); // [TASK-13: Make-up class] booked by tutors

  const [warnings, setWarnings] = useState([]); // [TASK-15: Low attendance]

  useEffect(() => {
    fetchRequests();
    fetchUpdates();
    fetchMakeUps();
    fetchWarnings();
  }, []);

  // [TASK-15]
  const fetchWarnings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/my-attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        const list = lowAttendanceWarnings(data);
        setWarnings(list);
        markUpdatesSeen(list);
      }
    } catch (error) {
      console.error("Fetch attendance warnings error:", error);
    }
  };

  // [TASK-13] opening this page counts them as seen, so the bell clears
  const fetchMakeUps = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/makeup-classes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        const list = Array.isArray(data?.classes) ? data.classes : [];
        setMakeUps(list);
        markUpdatesSeen(list);
      }
    } catch (error) {
      console.error("Fetch make-up classes error:", error);
    }
  };

  // Tutor's answer to the student's booking requests. Opening this page
  // counts them as seen, so the bell clears.
  const fetchUpdates = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/request-updates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        const list = Array.isArray(data?.updates) ? data.updates : [];
        setUpdates(list);
        markUpdatesSeen(list);
      }
    } catch (error) {
      console.error("Fetch booking updates error:", error);
    }
  };

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/pre-reschedule-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        setRequests(Array.isArray(data?.requests) ? data.requests : Array.isArray(data) ? data : []);
        // The original class day/time is not in this response; look it up from the student's classes.
        try {
          const clsRes = await fetch(`${API_STUDENT}/all-classes`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const clsData = await readBody(clsRes);
          const map = {};
          (Array.isArray(clsData?.data) ? clsData.data : []).forEach((c) => {
            map[c.request_id] = c;
          });
          setOriginalClasses(map);
        } catch (e) {
          console.error("Original classes lookup error:", e);
        }
      } else {
        console.error("Failed to fetch requests:", data);
      }
    } catch (error) {
      console.error("Fetch requests error:", error);
    } finally {
      setLoading(false);
    }
  };

  const acceptRequest = async (requestId, type) => {
    if (!await confirmDialog(`Are you sure you want to accept this ${type} request?`)) return;
    try {
      const token = localStorage.getItem("token");
      const endpoint = type === "Reschedule"
        ? `accept-reschedule/${requestId}`
        : `accept-preschedule/${requestId}`;
      const response = await fetch(`${API_STUDENT}/${endpoint}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        alert(type === "Reschedule" ? "Class Re-Scheduled Successfully" : "Class Pre-Scheduled Successfully");
        fetchRequests();
      } else {
        alert(data.message || "Failed to accept request");
      }
    } catch (error) {
      console.error("Accept request error:", error);
      alert("Network error");
    }
  };

  const rejectRequest = async (requestId) => {
    if (!await confirmDialog("Are you sure you want to reject this request?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/reject-request/${requestId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readBody(response);
      if (response.ok) {
        alert("Request rejected successfully");
        fetchRequests();
      } else {
        alert(data.message || "Failed to reject request");
      }
    } catch (error) {
      console.error("Reject request error:", error);
      alert("Network error");
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const weekdayOf = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" }) : "";

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <StudentLayout currentScreen="studentnotifications" onNavigate={onNavigate}>
      <Announcements />
      <UpdatesList />
      {/* [TASK-15: Low attendance] */}
      {warnings.map((w) => (
        <div key={w.key} style={{ background: "#fdecea", color: "#b3261e", border: "1px solid #f5c2bd", borderRadius: 8, padding: "10px 14px", marginBottom: 12 }}>
          Low attendance in <strong>{w.courseTitle}</strong>: {w.percent}% (at least 75% is required).
        </div>
      ))}

      {/* [TASK-13: Make-up class] */}
      {makeUps.length > 0 && (
        <>
          <div className="tdc-header">
            <div>
              <h2 className="tdc-title">Make-up Classes</h2>
              <p className="tdc-subtitle">Your tutor arranged these classes for topics you still need</p>
            </div>
            <span className="tdc-count">
              {makeUps.length} {makeUps.length === 1 ? "class" : "classes"}
            </span>
          </div>
          <div className="tdc-table-wrap bku-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Tutor</th>
                  <th>Course</th>
                  <th>Topics</th>
                  <th>Date</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {makeUps.map((m) => (
                  <tr key={m.requestId}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(m.tutorName)}</div>
                        <span className="tdc-name">{m.tutorName}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{m.courseTitle}</td>
                    <td>{m.topics}</td>
                    <td className="tdc-nowrap">
                      <div className="tdc-strong">{formatDate(m.date)}</div>
                      <div className="tas2-muted">{m.day}</div>
                    </td>
                    <td className="tdc-nowrap">
                      <span className="tdc-time"><IoTimeOutline /> {m.time}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {updates.length > 0 && (
        <>
          <div className="tdc-header">
            <div>
              <h2 className="tdc-title">Booking Updates</h2>
              <p className="tdc-subtitle">Answers from tutors to your booking requests (last 7 days)</p>
            </div>
            <span className="tdc-count">
              {updates.length} {updates.length === 1 ? "update" : "updates"}
            </span>
          </div>
          <div className="tdc-table-wrap bku-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Tutor</th>
                  <th>Course</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {updates.map((u) => (
                  <tr key={`${u.requestGroupId}:${u.status}`}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(u.tutorName)}</div>
                        <span className="tdc-name">{u.tutorName || "Tutor"}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{u.courseTitle}</td>
                    <td>
                      <span className={`bku-chip bku-${String(u.status).toLowerCase()}`}>
                        {u.status === "Accepted" && <IoCheckmarkCircle />}
                        {u.status === "Rejected" && <IoCloseCircle />}
                        {u.status === "Expired" && <IoTimeOutline />}
                        {u.status === "Accepted"
                          ? "Accepted — classes scheduled"
                          : u.status === "Rejected"
                            ? "Rejected by tutor"
                            : "No response — expired"}
                      </span>
                    </td>
                    <td className="tdc-nowrap">{formatDate(u.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Schedule Requests</h2>
          <p className="tdc-subtitle">Your tutors want to reschedule or pre-schedule these classes</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {requests.length} {requests.length === 1 ? "request" : "requests"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoNotificationsOutline />
          <p>Loading requests...</p>
        </div>
      ) : requests.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Tutor</th>
                <th>Course</th>
                <th>Request</th>
                <th>Original Class</th>
                <th>New Date</th>
                <th>New Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((item) => {
                const isReschedule = item.request_type === "Reschedule";
                const original = originalClasses[item.parent_request_id];
                const originalDate = item.original_class_date || original?.class_date;
                return (
                  <tr key={item.request_id}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(item.tutor_name)}</div>
                        <span className="tdc-name">{item.tutor_name}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{item.course_name}</td>
                    <td>
                      <span className={`tas2-grade ${isReschedule ? "tas2-grade-c" : "tas2-grade-b"} tsn-type`}>
                        {isReschedule ? <IoRepeat /> : <IoPlaySkipBack />} {item.request_type}
                      </span>
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-strong">{formatDate(originalDate)}</div>
                      <div className="tas2-muted">
                        {[original?.day || weekdayOf(originalDate), original?.time].filter(Boolean).join(" · ")}
                      </div>
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-strong">{formatDate(item.class_date)}</div>
                      <div className="tas2-muted">{item.day}</div>
                    </td>
                    <td className="tdc-nowrap">
                      <span className="tdc-time"><IoTimeOutline /> {item.time || "N/A"}</span>
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-actions">
                        <button
                          className="tdc-btn tdc-btn-primary"
                          onClick={() => acceptRequest(item.request_id, item.request_type)}
                        >
                          <IoCheckmarkCircle /> Accept
                        </button>
                        <button
                          className="tdc-btn tdc-btn-danger"
                          onClick={() => rejectRequest(item.request_id)}
                        >
                          <IoCloseCircle /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoNotificationsOutline />
          <p>You don't have any reschedule or pre-schedule requests at the moment.</p>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentNotifications;
