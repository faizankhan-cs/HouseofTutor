import React, { useEffect, useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentHistory({ onNavigate }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/student-class-history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (result.success) {
        setHistory(result.data || []);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("reject") || s.includes("cancel")) return "scl-status scl-status-rejected";
    if (s.includes("pending") || s.includes("requested")) return "scl-status scl-status-pending";
    return "scl-status scl-status-accepted";
  };

  return (
    <StudentLayout currentScreen="studenthistory" onNavigate={onNavigate}>
      <h2 className="scl-title">Class History</h2>

      {loading ? (
        <p className="loader">Loading your history...</p>
      ) : history.length > 0 ? (
        history.map((item) => (
          <div className="scl-card" key={item.request_id}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.course_name}</h3>
                {item.status && (
                  <span className={getStatusClass(item.status)}>{item.status}</span>
                )}
              </div>

              <p className="scl-tutor-name">Tutor: {item.tutor_name || "Unknown Tutor"}</p>

              <div className="scl-datetime">
                <span className="scl-icon">📅</span>
                <span className="scl-date-text">{formatDate(item.class_date)} ({item.day})</span>
              </div>

              <div className="scl-datetime">
                <span className="scl-icon">🕒</span>
                <span className="scl-time-text">{item.time}</span>
              </div>

              {item.request_type && (
                <p className="scl-type-text">Type: {item.request_type}</p>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No completed classes yet.</p>
      )}
    </StudentLayout>
  );
}

export default StudentHistory;
