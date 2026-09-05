import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";

function TeacherProfile({ onNavigate }) {
  const [profile, setProfile] = useState({
    fullName: "Loading...",
    email: "",
    cnic: "",
    experience: "",
    contact: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          onNavigate("");
          return;
        }

        // Backend port 5017 updated
        const response = await axios.get("http://localhost:5017/api/Tutor/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data) {
          const data = response.data;
          setProfile({
            fullName: data.full_name || "N/A",
            email: data.email || "N/A",
            cnic: data.cnic || "N/A",
            experience: data.experience !== undefined ? `${data.experience} Years` : "N/A",
            contact: data.phone || "N/A",
          });
        }
      } catch (error) {
        console.error("Profile fetch error detail:", error);
        
        // Fallback: Agar API fail ho jaye to purane localStorage se data dikhayein
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (userData) {
          setProfile({
            fullName: userData.full_name || "N/A",
            email: userData.email || "N/A",
            cnic: userData.cnic || "N/A",
            experience: userData.experience !== undefined ? `${userData.experience} Years` : "N/A",
            contact: userData.phone || "N/A",
          });
        }
      }
    };

    fetchProfile();
  }, [onNavigate]);

  return (
    <TeacherLayout currentScreen="teacher-profile" onNavigate={onNavigate}>
      <div className="tpr-wrapper">
        <h2 className="tpr-title">Profile Details</h2>
        
        <div className="tpr-container">
          {/* Full Name Field */}
          <div className="tpr-field">
            <label className="tpr-label">Full Name:</label>
            <div className="tpr-input-box">
               <p className="tpr-value">{profile.fullName}</p>
            </div>
          </div>

          {/* Email Field */}
          <div className="tpr-field">
            <label className="tpr-label">Email:</label>
            <div className="tpr-input-box">
               <p className="tpr-value">{profile.email}</p>
            </div>
          </div>

          {/* Contact Field */}
          <div className="tpr-field">
            <label className="tpr-label">Contact Number:</label>
            <div className="tpr-input-box">
               <p className="tpr-value">{profile.contact}</p>
            </div>
          </div>

          {/* CNIC Field */}
          <div className="tpr-field">
            <label className="tpr-label">CNIC:</label>
            <div className="tpr-input-box">
               <p className="tpr-value">{profile.cnic}</p>
            </div>
          </div>

          {/* Experience Field */}
          <div className="tpr-field">
            <label className="tpr-label">Experience:</label>
            <div className="tpr-input-box">
               <p className="tpr-value">{profile.experience}</p>
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherProfile;