import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGraduationCap, FaChalkboardTeacher, FaCheckCircle } from "react-icons/fa";

function RoleSelect({ onStudentSelect, onTeacherSelect }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("student");

  const handleSelection = (role) => {
    setSelected(role);
  };

  const handleContinue = () => {
    if (selected === "student") {
      onStudentSelect();
    } else if (selected === "teacher") {
      onTeacherSelect();
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-form-panel" style={{ flex: "1 1 100%" }}>
        <div className="auth-form-card" style={{ maxWidth: "520px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <img src="/House of Tutor.png" alt="House of Tutor Logo" style={{ width: 80, height: 80, objectFit: "contain", marginBottom: 20 }} />

          <span className="role-step-badge">STEP 1 OF 3</span>
          <h2 className="role-heading">Choose Your Account Type</h2>
          <p className="role-subheading">
            Select how you intend to use House of Tutor to personalize your experience.
          </p>

          {/* Student Card */}
          <div
            className={`role-card ${selected === "student" ? "selected" : ""}`}
            onClick={() => handleSelection("student")}
          >
            <div className="role-card-header">
              <span className="role-emoji"><FaGraduationCap /></span>
              <div className="role-title-group">
                <span className="role-eyebrow">Learner</span>
                <h2 className="role-title">I am a Student</h2>
              </div>
              <div className="role-radio-outer">
                {selected === "student" && <div className="role-radio-inner"></div>}
              </div>
            </div>
            <p className="role-description">
              Connect with qualified home and online tutors, book personalized sessions, track learning milestones, and elevate your academic performance.
            </p>
            <div className="role-features">
              <span className="role-feature"><FaCheckCircle /> Book Expert Tutors</span>
              <span className="role-feature"><FaCheckCircle /> Track Progress</span>
            </div>
          </div>

          {/* Teacher Card */}
          <div
            className={`role-card ${selected === "teacher" ? "selected" : ""}`}
            onClick={() => handleSelection("teacher")}
          >
            <div className="role-card-header">
              <span className="role-emoji"><FaChalkboardTeacher /></span>
              <div className="role-title-group">
                <span className="role-eyebrow">Educator</span>
                <h2 className="role-title">I am a Teacher</h2>
              </div>
              <div className="role-radio-outer">
                {selected === "teacher" && <div className="role-radio-inner"></div>}
              </div>
            </div>
            <p className="role-description">
              Share your expertise, set flexible teaching schedules, reach motivated students nearby, and manage bookings through a unified dashboard.
            </p>
            <div className="role-features">
              <span className="role-feature"><FaCheckCircle /> Manage Schedule</span>
              <span className="role-feature"><FaCheckCircle /> Grow Student Base</span>
            </div>
          </div>

          <button className="ds-pill-btn" style={{ width: "100%", maxWidth: "460px", marginTop: "8px", padding: "14px" }} onClick={handleContinue}>
            Continue
          </button>

          <p className="role-login-link">
            Already have an account? <span onClick={() => navigate("/")}>Log In</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RoleSelect;