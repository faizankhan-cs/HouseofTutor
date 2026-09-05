import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildClasses({ onNavigate }) {
  const { studentId, courseId } = useParams();
  const location = useLocation();
  const courseTitle = location.state?.courseTitle;
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClasses();
  }, [studentId, courseId]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-classes/${studentId}/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data || []);
    } catch (error) {
      console.error("Fetch classes error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("reject") || s.includes("cancel")) return "scl-status scl-status-rejected";
    if (s.includes("pending")) return "scl-status scl-status-pending";
    return "scl-status scl-status-accepted";
  };

  return (
    <ParentLayout currentScreen="parentchildclasses" onNavigate={onNavigate}>
      <h2 className="scl-title">{courseTitle || "Enrolled Classes"}</h2>

      {loading ? (
        <p className="loader">Loading class schedule...</p>
      ) : classes.length > 0 ? (
        classes.map((item) => (
          <div className="scl-card" key={item.requestId}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.courseName}</h3>
                <span className={getStatusClass(item.status)}>{item.status}</span>
              </div>
              <p className="scl-tutor-name">Tutor: {item.tutorName}</p>
              <p className="scl-type-text">{item.tutorEmail} — {item.tutorPhone || "N/A"}</p>
              <div className="scl-datetime">
                <span className="scl-icon">📅</span>
                <span className="scl-date-text">
                  {item.classDate ? new Date(item.classDate).toLocaleDateString() : "-"} — {item.day}, {item.time}
                </span>
              </div>
              {item.requestType && <p className="scl-type-text">Type: {item.requestType}</p>}
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">There are currently no class sessions recorded for this course.</p>
      )}
    </ParentLayout>
  );
}

export default ParentChildClasses;
