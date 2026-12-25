import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoSchoolOutline,
  IoRibbonOutline,
  IoLocationOutline,
  IoBookOutline,
  IoChevronDownOutline,
  IoChevronUpOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

const getInitials = (name) => {
  if (!name) return "T";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const getBorderColor = (status) => {
  const key = (status || "").toLowerCase();
  if (key === "approved") return "#16a34a";
  if (key === "pending") return "#d97706";
  if (key === "blocked") return "#dc2626";
  return "#94a3b8";
};

function AdminTutorCourses({ onNavigate }) {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTutor, setExpandedTutor] = useState(null);

  useEffect(() => {
    fetchTutorCourses();
  }, []);

  const fetchTutorCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-tutors-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTutors(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch tutor courses error:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTutor = (id) => {
    setExpandedTutor((prev) => (prev === id ? null : id));
  };

  return (
    <AdminLayout currentScreen="admintutorcourses" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Tutor Fees</h2>
        <p className="admin-subject-subtitle">See what each tutor charges per course</p>
      </div>

      {!loading && (
        <div className="admin-stats-banner">
          <div className="admin-stats-banner-left">
            <IoSchoolOutline />
            <span>Total Tutors: <span className="admin-stats-banner-count">{tutors.length}</span></span>
          </div>
        </div>
      )}

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : tutors.length > 0 ? (
        tutors.map((tutor) => {
          const isExpanded = expandedTutor === tutor.tutor_id;
          const statusKey = (tutor.status || "").toLowerCase();
          return (
            <div
              className="admin-teacher-card"
              key={tutor.tutor_id}
              style={{ borderLeft: `4px solid ${getBorderColor(tutor.status)}` }}
            >
              <div className="atc-tutor-top" style={{ cursor: "pointer" }} onClick={() => toggleTutor(tutor.tutor_id)}>
                <div className="atc-identity">
                  <span className="admin-avatar-circle">{getInitials(tutor.tutor_name)}</span>
                  <p className="admin-teacher-name">{tutor.tutor_name}</p>
                </div>
                <div className="atc-status-chevron">
                  <span className={`admin-status-pill ${statusKey}`}>
                    <span className="dot"></span> {tutor.status}
                  </span>
                  {isExpanded ? <IoChevronUpOutline className="atc-chevron" /> : <IoChevronDownOutline className="atc-chevron" />}
                </div>
              </div>

              <div className="atc-meta-stack">
                <div className="admin-detail-item">
                  <IoRibbonOutline />
                  <span>{tutor.qualification} — {tutor.experience} yrs experience</span>
                </div>
                <div className="admin-detail-item">
                  <IoLocationOutline />
                  <span>{tutor.location || "Not Available"}</span>
                </div>
              </div>

              <div className="atc-course-badge-row">
                <span className="admin-total-badge">{tutor.total_courses} course(s)</span>
              </div>

              {isExpanded && (
                <div className="atc-course-list">
                  {(tutor.courses || []).map((course) => (
                    <div className="atc-course-card" key={course.course_id}>
                      <div className="atc-course-top">
                        <span className="admin-subject-avatar"><IoBookOutline /></span>
                        <span className="atc-course-name">{course.course_name}</span>
                        <span className="atc-grade-badge">Grade {course.grade}</span>
                      </div>

                      <div className="admin-rate-pill fee atc-fee-pill">
                        <div className="admin-rate-pill-label">Hourly Fee</div>
                        <div className="admin-rate-pill-value">Rs. {course.hourly_rate}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      ) : (
        <p className="no-data">No tutors found.</p>
      )}

    </AdminLayout>
  );
}

export default AdminTutorCourses;
