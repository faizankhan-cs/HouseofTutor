import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminTutorCourses({ onNavigate }) {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTutor, setExpandedTutor] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [selectedTutorId, setSelectedTutorId] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [minRate, setMinRate] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [saving, setSaving] = useState(false);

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

  const openRateModal = (course) => {
    setSelectedTutorId(course.tutor_id);
    setSelectedCourseId(course.course_id);
    setMinRate(course.admin_set_min_hourly_rate?.toString() || "");
    setMaxRate(course.admin_set_max_hourly_rate?.toString() || "");
    setShowModal(true);
  };

  const saveRate = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_ADMIN}/set-rate-by-tutor-course`, {
        tutorId: selectedTutorId,
        courseId: selectedCourseId,
        minHourlyRate: Number(minRate),
        maxHourlyRate: Number(maxRate),
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Rate updated successfully");
      setShowModal(false);
      fetchTutorCourses();
    } catch (error) {
      console.error("Set rate error:", error);
      alert(error.response?.data?.message || "Failed to update rate.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout currentScreen="admintutorcourses" onNavigate={onNavigate}>
      <h2 className="admin-subject-title">Tutor Course Rates</h2>

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : tutors.length > 0 ? (
        tutors.map((tutor) => (
          <div className="admin-teacher-card" key={tutor.tutor_id}>
            <div className="admin-teacher-top" style={{ cursor: "pointer" }} onClick={() => toggleTutor(tutor.tutor_id)}>
              <span className="admin-teacher-emoji">👨‍🏫</span>
              <div>
                <p className="admin-teacher-name">{tutor.tutor_name} ({tutor.status})</p>
                <p className="admin-teacher-subjects">{tutor.qualification} — {tutor.experience} yrs — {tutor.location}</p>
                <p className="admin-teacher-rating">{tutor.total_courses} course(s)</p>
              </div>
            </div>

            {expandedTutor === tutor.tutor_id && (
              <div style={{ marginTop: "12px" }}>
                {(tutor.courses || []).map((course) => (
                  <div className="ttc-card" key={course.course_id}>
                    <p className="ttc-time">{course.course_name} — Grade {course.grade}</p>
                    <p className="ttc-detail">Hourly Fee: Rs. {course.hourly_rate}</p>
                    <p className="ttc-detail">
                      Admin Range: {course.admin_set_min_hourly_rate == null ? "-" : `Rs. ${course.admin_set_min_hourly_rate}`}
                      {" - "}
                      {course.admin_set_max_hourly_rate == null ? "-" : `Rs. ${course.admin_set_max_hourly_rate}`}
                    </p>
                    <div className="ttc-actions">
                      <button className="ttc-btn" onClick={() => openRateModal(course)}>Set Hourly Limits</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      ) : (
        <p className="no-data">No tutors found.</p>
      )}

      {showModal && (
        <div className="custom-modal-overlay" onClick={() => !saving && setShowModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Set Hourly Limits</h3>

            <label className="td-modal-label">Minimum Hourly Rate</label>
            <input
              type="number"
              className="td-modal-input"
              value={minRate}
              onChange={(e) => setMinRate(e.target.value)}
            />

            <label className="td-modal-label">Maximum Hourly Rate</label>
            <input
              type="number"
              className="td-modal-input"
              value={maxRate}
              onChange={(e) => setMaxRate(e.target.value)}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={saveRate} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
              <button className="td-cancel-btn" onClick={() => setShowModal(false)} disabled={saving}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminTutorCourses;
