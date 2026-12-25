import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  IoChevronBack, IoCheckmark, IoMail, IoCall, IoIdCard, IoLocation,
  IoLocateOutline, IoCompassOutline,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import AttendanceView from "../../components/AttendanceView"; // [TASK-12: Attendance view]
import { API_TUTOR } from "../../assets/config";

function TeacherStudentProfile({ onNavigate }) {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  // [TASK-12: Attendance view] this tutor's attendance records of the student
  const [attendance, setAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  useEffect(() => {
    fetchStudentProfile();
    fetchAttendance();
  }, [studentId]);

  const fetchAttendance = async () => {
    try {
      setAttendanceLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_TUTOR}/student-attendance/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(res.data);
    } catch (error) {
      console.error("Attendance load error:", error);
      setAttendance(null);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const fetchStudentProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/student-profile/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudent(response.data);
    } catch (error) {
      console.error("Fetch student profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <TeacherLayout currentScreen="teacherstudentprofile" onNavigate={onNavigate}>
      <div className="tsp-header">
        <button className="tsp-back" onClick={() => navigate(-1)} title="Back"><IoChevronBack /></button>
        <div>
          <h2 className="tsp-title">Student Profile</h2>
          <p className="tsp-subtitle">View the student's contact and location details</p>
        </div>
      </div>

      {loading ? (
        <p className="loader">Loading profile...</p>
      ) : student ? (
        <div className="tsp-layout">
          <aside className="tsp-card tsp-hero">
            <div className="tsp-avatar">
              {getInitials(student.full_name)}
              <span className="tsp-avatar-check"><IoCheckmark /></span>
            </div>
            <p className="tsp-name">{student.full_name || "N/A"}</p>
            <span className="tsp-role">Student</span>
          </aside>

          <div className="tsp-main">
            <section className="tsp-card">
              <h3 className="tsp-section">Contact Information</h3>
              <div className="tsp-grid">
                <div className="tsp-item">
                  <span className="tsp-icon"><IoMail /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">Email Address</p>
                    <p className="tsp-value">{student.email || "N/A"}</p>
                  </div>
                </div>
                <div className="tsp-item">
                  <span className="tsp-icon"><IoCall /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">Phone Number</p>
                    <p className="tsp-value">{student.phone || "N/A"}</p>
                  </div>
                </div>
                <div className="tsp-item">
                  <span className="tsp-icon"><IoIdCard /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">CNIC / National ID</p>
                    <p className="tsp-value">{student.cnic || "N/A"}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="tsp-card">
              <h3 className="tsp-section">Location Details</h3>
              <div className="tsp-grid">
                <div className="tsp-item">
                  <span className="tsp-icon"><IoLocation /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">City / Location</p>
                    <p className="tsp-value">{student.location || "N/A"}</p>
                  </div>
                </div>
                <div className="tsp-item">
                  <span className="tsp-icon"><IoLocateOutline /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">Latitude</p>
                    <p className="tsp-value">{student.latitude ?? "N/A"}</p>
                  </div>
                </div>
                <div className="tsp-item">
                  <span className="tsp-icon"><IoCompassOutline /></span>
                  <div className="tsp-item-text">
                    <p className="tsp-label">Longitude</p>
                    <p className="tsp-value">{student.longitude ?? "N/A"}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* [TASK-12: Attendance view] */}
          <h3 className="tsp-section" style={{ marginTop: 24 }}>Attendance</h3>
          <AttendanceView data={attendance} loading={attendanceLoading} />
        </div>
      ) : (
        <p className="no-data">Student profile not found.</p>
      )}
    </TeacherLayout>
  );
}

export default TeacherStudentProfile;
