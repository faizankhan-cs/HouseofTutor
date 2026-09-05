import React, { useEffect, useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentNotifications({ onNavigate }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/pre-reschedule-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setRequests(Array.isArray(data) ? data : []);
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
    if (!window.confirm(`Are you sure you want to accept this ${type} request?`)) return;
    try {
      const token = localStorage.getItem("token");
      const endpoint = type === "Reschedule"
        ? `accept-reschedule/${requestId}`
        : `accept-preschedule/${requestId}`;
      const response = await fetch(`${API_STUDENT}/${endpoint}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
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
    if (!window.confirm("Are you sure you want to reject this request?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/reject-request/${requestId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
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

  return (
    <StudentLayout currentScreen="studentnotifications" onNavigate={onNavigate}>
      <h2 className="scl-title">Schedule Requests</h2>

      {loading ? (
        <p className="loader">Loading requests...</p>
      ) : requests.length > 0 ? (
        requests.map((item) => (
          <div className="scl-card" key={item.request_id}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.course_name}</h3>
                <span className="scl-status scl-status-pending">{item.request_type}</span>
              </div>

              <p className="scl-tutor-name">Tutor: {item.tutor_name}</p>

              <div className="scl-datetime">
                <span className="scl-icon">📅</span>
                <span className="scl-date-text">{item.class_date} — {item.day}, {item.time}</span>
              </div>

              <div className="scl-actions">
                <button
                  className="scl-action-btn"
                  onClick={() => acceptRequest(item.request_id, item.request_type)}
                >
                  Accept
                </button>
                <button
                  className="scl-action-btn"
                  style={{ backgroundColor: "#e74c3c" }}
                  onClick={() => rejectRequest(item.request_id)}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">You don't have any reschedule or pre-schedule requests at the moment.</p>
      )}
    </StudentLayout>
  );
}

export default StudentNotifications;
