import React from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
const profile = {
  fullName: "Maryam Bibi",
  email: "maryam123@gmail.com",
  cnic: "31101-1527481-1",
  contact: "+92 333 5123456",
};

function StudentProfile({ onNavigate }) {
  return (
    <StudentLayout currentScreen="studentprofile" onNavigate={onNavigate}>

      <div className="tpr-wrapper">

        <div className="tpr-field">
          <label className="tpr-label">Full Name:</label>
          <div className="tpr-input-box">
            <p className="tpr-value">{profile.fullName}</p>
          </div>
        </div>

        <div className="tpr-field">
          <label className="tpr-label">E-Mail:</label>
          <div className="tpr-input-box">
            <p className="tpr-value">{profile.email}</p>
          </div>
        </div>

        <div className="tpr-field">
          <label className="tpr-label">CNIC:</label>
          <div className="tpr-input-box">
            <p className="tpr-value">{profile.cnic}</p>
          </div>
        </div>

        <div className="tpr-field">
          <label className="tpr-label">Contact Number:</label>
          <div className="tpr-input-box">
            <p className="tpr-value">{profile.contact}</p>
          </div>
        </div>

      </div>

    </StudentLayout>
  );
}

export default StudentProfile;