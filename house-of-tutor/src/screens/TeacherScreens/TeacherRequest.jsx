import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaUser, FaCalendarCheck, FaCalendarAlt, FaClock, FaShapes,
  FaUserCircle, FaCheckCircle, FaTimesCircle
} from "react-icons/fa";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherRequest({ onNavigate }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Requests (Controller ke "my-requests" endpoint se)
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_TUTOR}/my-requests`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Backend wraps the array as { success, message, data }, so we need .data.data
        setRequests(Array.isArray(response.data?.data) ? response.data.data : []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching requests:", error);
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // 2. Handle Action (Accept/Reject endpoints)
  const handleAction = async (id, actionType) => {
    try {
      const token = localStorage.getItem("token");
      const endpoint = actionType === "accept"
        ? `${API_TUTOR}/accept-request/${id}`
        : `${API_TUTOR}/reject-request/${id}`;

      await axios.put(endpoint, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // List se request remove karein
      setRequests(requests.filter(req => req.request_id !== id));
      alert(`Request ${actionType === "accept" ? "Accepted" : "Rejected"}!`);
    } catch (error) {
      console.error("Error updating request:", error);
      const data = error.response?.data;
      alert((typeof data === "string" ? data : data?.message) || "Action failed. Please try again.");
    }
  };

  const trimTime = (t) => (t ? String(t).slice(0, 5) : "");

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toISOString().split("T")[0];
  };

  return (
    <TeacherLayout currentScreen="teacher-request" onNavigate={onNavigate}>
      <div className="treq-scroll-wrapper">
        <h2 className="tdc-title" style={{textAlign: 'center', margin: '15px 0'}}>New Requests</h2>
        {!loading && requests.length > 0 && (
          <p className="request-confirm-note" style={{ textAlign: 'center', margin: '0 15px 15px' }}>
            Requests are sequential — respond promptly, as unanswered requests may be reassigned to the next tutor.
          </p>
        )}

        {loading ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>No pending requests found.</p>
        ) : (
          requests.map((req) => (
            <div className="trq-card" key={req.request_id}>
              <div className="trq-head">
                <div className="trq-avatar"><FaUser /></div>
                <div className="trq-name-wrap">
                  <p className="trq-name">{req.student_name}</p>
                  <p className="trq-sub">Teaching Request</p>
                </div>
                <span className="trq-course">{req.course_name}</span>
              </div>

              <div className="trq-divider" />

              <div className="trq-details">
                <div className="trq-row">
                  <span className="trq-icon"><FaCalendarCheck /></span>
                  <span className="trq-label">Requested On</span>
                  <span className="trq-value">{formatDate(req.request_date)}</span>
                </div>
                <div className="trq-row">
                  <span className="trq-icon"><FaCalendarAlt /></span>
                  <span className="trq-label">Class Start Date</span>
                  <span className="trq-value">{formatDate(req.class_date)}</span>
                </div>
                <div className="trq-row">
                  <span className="trq-icon"><FaClock /></span>
                  <span className="trq-label">Schedule &amp; Time</span>
                  <span className="trq-value">
                    {Array.isArray(req.slots) && req.slots.length > 0
                      ? req.slots.map((s) => `${s.day} ${trimTime(s.start_time)}-${trimTime(s.end_time)}`).join(", ")
                      : `${req.day} • ${req.time}`}
                  </span>
                </div>
                {req.has_course_plan && (
                  <div className="trq-row">
                    <span className="trq-icon"><FaShapes /></span>
                    <span className="trq-label">Course Plan</span>
                    <span className="trq-value">
                      {req.plan_type} • {req.requested_duration_weeks} weeks × {req.requested_classes_per_week}/week • {req.total_classes} classes
                    </span>
                  </div>
                )}
                {req.response_deadline && (
                  <div className="trq-row">
                    <span className="trq-icon"><FaClock /></span>
                    <span className="trq-label">Respond By</span>
                    <span className="trq-value">{new Date(req.response_deadline).toLocaleString()}</span>
                  </div>
                )}
                <div className="trq-row">
                  <span className="trq-icon"><FaShapes /></span>
                  <span className="trq-label">Request Category</span>
                  <span className="trq-value">{req.request_type}</span>
                </div>
              </div>

              <button
                className="trq-btn-profile"
                onClick={() => navigate(`/teacher-student-profile/${req.student_id}`)}
              >
                <FaUserCircle /> View Student Profile
              </button>

              <div className="trq-actions">
                <button
                  className="trq-btn-accept"
                  onClick={() => handleAction(req.request_id, "accept")}
                >
                  <FaCheckCircle /> Accept Request
                </button>
                <button
                  className="trq-btn-decline"
                  onClick={() => handleAction(req.request_id, "reject")}
                >
                  <FaTimesCircle /> Decline
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </TeacherLayout>
  );
}

export default TeacherRequest;