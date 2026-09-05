import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../App.css";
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
        setRequests(response.data.data);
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
      alert("Action failed. Please check backend.");
    }
  };

  return (
    <TeacherLayout currentScreen="teacherrequest" onNavigate={onNavigate}>
      <div className="treq-scroll-wrapper">
        <h2 className="tpr-title" style={{textAlign: 'center', margin: '15px 0'}}>New Requests</h2>

        {loading ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>No pending requests found.</p>
        ) : (
          requests.map((req) => (
            <div className="treq-card" key={req.request_id}>
              <div className="treq-header">
                <span className="treq-header-label">Teaching Request</span>
                <span className="treq-subject-badge">{req.course_name}</span>
              </div>

              <div className="treq-body">
                <p className="treq-student">{req.student_name}</p>
                <p className="treq-semester">Status: {req.status}</p>
                <div className="treq-divider" />
                <p className="treq-detail">Date: {new Date(req.request_date).toLocaleDateString()}</p>

                <div className="treq-actions">
                  <button
                    className="treq-btn-accept"
                    onClick={() => handleAction(req.request_id, "accept")}
                  >
                    Accept
                  </button>
                  <button
                    className="treq-btn-decline"
                    onClick={() => handleAction(req.request_id, "reject")}
                  >
                    Reject
                  </button>
                  <button
                    className="treq-btn-decline"
                    onClick={() => navigate(`/teacher-student-profile/${req.student_id}`)}
                  >
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </TeacherLayout>
  );
}

export default TeacherRequest;