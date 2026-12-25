import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoPeopleOutline, IoCalendarOutline, IoTimeOutline, IoChevronDown, IoChevronUp,
} from "react-icons/io5";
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

  const students = dashboard.students || [];

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("cancel") || s.includes("reject")) return "tas2-grade tas2-grade-d";
    if (s.includes("complete")) return "tas2-grade tas2-grade-a";
    if (s.includes("accept")) return "tas2-grade tas2-grade-b";
    return "tas2-grade tas2-grade-c";
  };

  return (
    <TeacherLayout currentScreen="teacherstudentsoverview" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">My Students Overview</h2>
          <p className="tdc-subtitle">Your students and every class you have had with them</p>
        </div>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>Loading overview...</p>
        </div>
      ) : (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoCalendarOutline /></span>
              <div>
                <p className="tso-stat-label">Total Classes</p>
                <p className="tso-stat-value">{dashboard.totalClasses || 0}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoPeopleOutline /></span>
              <div>
                <p className="tso-stat-label">Total Students</p>
                <p className="tso-stat-value">{students.length}</p>
              </div>
            </div>
          </div>

          {students.length > 0 ? (
            <div className="tdc-table-wrap">
              <table className="tdc-table">
                <thead>
                  <tr>
                    <th className="tdc-col-left">Student</th>
                    <th>Total Classes</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => {
                    const isOpen = !!expanded[student.studentId];
                    return (
                      <React.Fragment key={student.studentId}>
                        <tr className={`tso-row ${isOpen ? "tso-row-open" : ""}`} onClick={() => toggleDropdown(student.studentId)}>
                          <td className="tdc-col-left">
                            <div className="tdc-student">
                              <div className="tdc-avatar">{getInitials(student.studentName)}</div>
                              <span className="tdc-name">{student.studentName}</span>
                            </div>
                          </td>
                          <td>
                            <span className="tdc-count">
                              {student.totalClasses} {student.totalClasses === 1 ? "Class" : "Classes"}
                            </span>
                          </td>
                          <td>
                            <button className="tdc-btn tdc-btn-outline tso-toggle" type="button">
                              {isOpen ? <><IoChevronUp /> Hide</> : <><IoChevronDown /> View Classes</>}
                            </button>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr className="tso-detail-row">
                            <td colSpan={3}>
                              {student.classes && student.classes.length > 0 ? (
                                <table className="tdc-table tso-inner">
                                  <thead>
                                    <tr>
                                      <th>Class ID</th>
                                      <th>Date</th>
                                      <th>Time</th>
                                      <th>Type</th>
                                      <th>Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {student.classes.map((cls) => (
                                      <tr key={cls.requestId}>
                                        <td className="tas2-muted">#{cls.requestId}</td>
                                        <td className="tdc-strong tdc-nowrap">{formatDate(cls.classDate)}</td>
                                        <td className="tdc-nowrap">
                                          <span className="tdc-time"><IoTimeOutline /> {cls.time || "N/A"}</span>
                                        </td>
                                        <td><span className="tdc-type">{cls.requestType || "Standard"}</span></td>
                                        <td>
                                          <span className={getStatusClass(cls.status)}>{cls.status || "Pending"}</span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <p className="tso-no-classes">No class records available.</p>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="tdc-empty">
              <IoPeopleOutline />
              <p>When students book sessions with you, they will appear here.</p>
            </div>
          )}
        </>
      )}
    </TeacherLayout>
  );
}

export default TeacherStudentsOverview;
