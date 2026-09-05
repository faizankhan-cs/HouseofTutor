import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherStudentsOverview({ onNavigate }) {
  const [dashboard, setDashboard] = useState({ totalClasses: 0, students: [] });
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    getDashboard();
  }, []);

  const getDashboard = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/my-dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboard(response.data || { totalClasses: 0, students: [] });
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleDropdown = (studentId) => {
    setExpanded((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  return (
    <TeacherLayout currentScreen="teacherstudentsoverview" onNavigate={onNavigate}>
      <h2 className="scl-title">My Students Overview</h2>

      {loading ? (
        <p className="loader">Loading dashboard...</p>
      ) : (
        <>
          <div className="ttc-card" style={{ backgroundColor: "#00897b", color: "#fff" }}>
            <p className="ttc-time" style={{ color: "#fff" }}>Total Classes</p>
            <p style={{ fontSize: "32px", fontWeight: 800, margin: 0 }}>{dashboard.totalClasses || 0}</p>
          </div>

          {dashboard.students && dashboard.students.length > 0 ? (
            dashboard.students.map((student) => (
              <div className="scl-card" key={student.studentId}>
                <div className="scl-card-accent"></div>
                <div className="scl-card-content">
                  <div
                    className="scl-card-top"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleDropdown(student.studentId)}
                  >
                    <h3 className="scl-course-title">{student.studentName}</h3>
                    <span className="scl-status scl-status-accepted">
                      {student.totalClasses} {student.totalClasses === 1 ? "Class" : "Classes"}
                    </span>
                  </div>

                  {expanded[student.studentId] && (
                    <div style={{ marginTop: "12px" }}>
                      {student.classes && student.classes.length > 0 ? (
                        student.classes.map((cls) => (
                          <div key={cls.requestId} className="ttc-card" style={{ marginBottom: "8px" }}>
                            <p className="ttc-detail">ID: #{cls.requestId} — {cls.status || "Pending"}</p>
                            <p className="ttc-detail">Date: {cls.classDate || "N/A"} | Time: {cls.time || "N/A"}</p>
                            <p className="ttc-detail">Type: {cls.requestType || "Standard"}</p>
                          </div>
                        ))
                      ) : (
                        <p className="no-data">No class records available.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">When students book sessions with you, they will appear here.</p>
          )}
        </>
      )}
    </TeacherLayout>
  );
}

export default TeacherStudentsOverview;
