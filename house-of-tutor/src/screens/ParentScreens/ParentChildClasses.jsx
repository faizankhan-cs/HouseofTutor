import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { IoChevronBack, IoTimeOutline, IoCalendarOutline } from "react-icons/io5";
import ChildLayout from "../../components/ChildLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildClasses({ onNavigate }) {
  const { studentId, courseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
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
    if (s.includes("reject") || s.includes("cancel")) return "tas2-grade tas2-grade-d";
    if (s.includes("pending") || s.includes("requested")) return "tas2-grade tas2-grade-c";
    return "tas2-grade tas2-grade-a";
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <ChildLayout studentId={studentId} currentScreen="childcourses" onNavigate={onNavigate}>
      <div className="tsp-header">
        <button className="tsp-back" onClick={() => navigate(`/parent-child-courses/${studentId}`)} title="Back to courses">
          <IoChevronBack />
        </button>
        <div style={{ flex: 1 }}>
          <h2 className="tsp-title">{courseTitle || "Enrolled Classes"}</h2>
          <p className="tsp-subtitle">All class sessions for this course</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {classes.length} {classes.length === 1 ? "class" : "classes"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>Loading class schedule...</p>
        </div>
      ) : classes.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th className="tdc-col-left">Tutor</th>
                <th>Class Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((item) => (
                <tr key={item.requestId}>
                  <td className="tdc-nowrap">
                    <div className="tdc-strong">{formatDate(item.classDate)}</div>
                    <div className="tas2-muted">{item.day}</div>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {item.time || "-"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(item.tutorName)}</div>
                      <div>
                        <div className="tdc-name">{item.tutorName}</div>
                        <div className="tas2-muted tsf-sub">
                          {item.tutorEmail}{item.tutorPhone ? ` · ${item.tutorPhone}` : ""}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><span className="tdc-type">{item.requestType || "Normal"}</span></td>
                  <td><span className={getStatusClass(item.status)}>{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>There are currently no class sessions recorded for this course.</p>
        </div>
      )}
    </ChildLayout>
  );
}

export default ParentChildClasses;
