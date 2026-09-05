import React, { useState } from "react";
import "../../App.css";

function RoleSelect({ onStudentSelect, onTeacherSelect }) {
  const [selected, setSelected] = useState("");

  // Role select hote hi foran function call karne ke liye handler
  const handleSelection = (role) => {
    setSelected(role);
    if (role === "student") {
      onStudentSelect(); // Ye App.jsx mein navigate("/studentsignup") ko trigger karega
    } else if (role === "teacher") {
      onTeacherSelect(); // Ye App.jsx mein navigate("/teachersignup") ko trigger karega
    }
  };

  return (
    <div className="role-container">
      <div className="role-card-wrapper"> {/* Wrapper added for layout stability */}
        <div className="role-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>

        {/* Student Card */}
        <div
          className={`role-card ${selected === "student" ? "selected" : ""}`}
          onClick={() => handleSelection("student")}
        >
          <div className="role-card-header">
            <div className="role-radio-outer">
               {selected === "student" && <div className="role-radio-inner"></div>}
            </div>
            <span className="role-emoji">🎓</span>
            <h2 className="role-title">I am a Student</h2>
          </div>
          <p className="role-description">
            I am here to enhance my learning experience by connecting with qualified tutors.
            I want to book sessions, track my progress, and improve my academic performance.
          </p>
        </div>

        {/* Teacher Card */}
        <div
          className={`role-card ${selected === "teacher" ? "selected" : ""}`}
          onClick={() => handleSelection("teacher")}
        >
          <div className="role-card-header">
            <div className="role-radio-outer">
               {selected === "teacher" && <div className="role-radio-inner"></div>}
            </div>
            <span className="role-emoji">🏆</span>
            <h2 className="role-title">I am a Teacher</h2>
          </div>
          <p className="role-description">
            I am here to share my knowledge and help students achieve academic success.
            I want to manage my teaching schedule and monitor student progress.
          </p>
        </div>
      </div>
    </div>
  );
}

export default RoleSelect;