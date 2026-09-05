import React, { useEffect, useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentProfile({ onNavigate }) {
  const [profile, setProfile] = useState({
    fullName: "Loading...",
    email: "",
    cnic: "",
    contact: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_STUDENT}/my-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) {
          setProfile({
            fullName: data.full_name || "N/A",
            email: data.email || "N/A",
            cnic: data.cnic || "N/A",
            contact: data.phone || "N/A",
          });
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
      }
    };

    fetchProfile();
  }, []);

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