import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherStudentProfile({ onNavigate }) {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentProfile();
  }, [studentId]);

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

  return (
    <TeacherLayout currentScreen="teacherstudentprofile" onNavigate={onNavigate}>
      <h2 className="scl-title">Student Profile</h2>

      {loading ? (
        <p className="loader">Loading profile...</p>
      ) : student ? (
        <div className="tpr-wrapper">
          <div className="tpr-field">
            <label className="tpr-label">Full Name:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">{student.full_name || "N/A"}</p>
            </div>
          </div>

          <div className="tpr-field">
            <label className="tpr-label">Email:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">{student.email || "N/A"}</p>
            </div>
          </div>

          <div className="tpr-field">
            <label className="tpr-label">Contact Number:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">{student.phone || "N/A"}</p>
            </div>
          </div>

          <div className="tpr-field">
            <label className="tpr-label">CNIC:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">{student.cnic || "N/A"}</p>
            </div>
          </div>

          <div className="tpr-field">
            <label className="tpr-label">Location:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">{student.location || "N/A"}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="no-data">Student profile not found.</p>
      )}
    </TeacherLayout>
  );
}

export default TeacherStudentProfile;
