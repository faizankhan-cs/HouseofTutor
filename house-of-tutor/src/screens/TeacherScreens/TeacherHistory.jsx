import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherHistory({ onNavigate }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClassHistory();
  }, []);

  const fetchClassHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/tutor-class-history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = response.data;
      setHistory(result.success ? (result.data || []) : []);
    } catch (error) {
      console.error("History fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("cancel")) return "scl-status scl-status-rejected";
    if (s.includes("pending")) return "scl-status scl-status-pending";
    return "scl-status scl-status-accepted";
  };

  return (
    <TeacherLayout currentScreen="teacherhistory" onNavigate={onNavigate}>
      <h2 className="scl-title">Class History</h2>

      {loading ? (
        <p className="loader">Loading history...</p>
      ) : history.length > 0 ? (
        history.map((item) => (
          <div className="scl-card" key={item.request_id}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.course_name}</h3>
                {item.status && <span className={getStatusClass(item.status)}>{item.status}</span>}
              </div>
              <p className="scl-tutor-name">Student: {item.student_name}</p>
              <div className="scl-datetime">
                <span className="scl-icon">📅</span>
                <span className="scl-date-text">{item.class_date} — {item.day}, {item.time}</span>
              </div>
              {item.request_type && <p className="scl-type-text">Type: {item.request_type}</p>}
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No completed classes yet.</p>
      )}
    </TeacherLayout>
  );
}

export default TeacherHistory;
