import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  IoCheckmark, IoMail, IoCall, IoIdCard, IoSchool, IoBriefcase, IoLocate,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import OutsideRadiusCard from "../../components/OutsideRadiusCard"; // [MARYAM-M6]
import EditProfileButton from "../../components/EditProfileButton"; // [FRIEND-B1]
import { API_TUTOR } from "../../assets/config";

function TeacherProfile({ onNavigate }) {
  const [profile, setProfile] = useState({
    fullName: "Loading...",
    email: "",
    cnic: "",
    experience: "",
    contact: "",
    qualification: "",
    radius: "",
    teachingMode: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          onNavigate("");
          return;
        }

        const response = await axios.get(`${API_TUTOR}/my-profile`, {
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
            qualification: data.qualification || "N/A",
            radius: data.radius != null ? `${data.radius} km` : "N/A",
            teachingMode: data.teaching_mode, // [FRIEND-B1]
            outside: { accepts: !!data.teach_outside_radius, maximum: data.maximum_extended_radius }, // [MARYAM-M6]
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
            qualification: userData.qualification || "N/A",
            radius: userData.radius != null ? `${userData.radius} km` : "N/A",
          });
        }
      }
    };

    fetchProfile();
  }, [onNavigate]);

  const getInitials = (name) => {
    if (!name || name === "Loading...") return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const contactItems = [
    { icon: <IoMail />, label: "Email Address", value: profile.email },
    { icon: <IoCall />, label: "Phone Number", value: profile.contact },
    { icon: <IoIdCard />, label: "CNIC / National ID", value: profile.cnic },
  ];

  const professionalItems = [
    { icon: <IoSchool />, label: "Qualification", value: profile.qualification },
    { icon: <IoBriefcase />, label: "Experience", value: profile.experience },
    // [FRIEND-B1] radius applies to Visiting tutors only
    ...(profile.teachingMode === "Visiting" ? [{ icon: <IoLocate />, label: "Teaching Radius", value: profile.radius }] : []),
  ];

  const renderItems = (items) => (
    <div className="tsp-grid">
      {items.map((item) => (
        <div className="tsp-item" key={item.label}>
          <span className="tsp-icon">{item.icon}</span>
          <div className="tsp-item-text">
            <p className="tsp-label">{item.label}</p>
            <p className="tsp-value">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <TeacherLayout currentScreen="teacher-profile" onNavigate={onNavigate}>
      <div className="tsp-header">
        <div>
          <h2 className="tsp-title">My Profile</h2>
          <p className="tsp-subtitle">Your personal and professional details</p>
        </div>
      </div>

      <div className="tsp-layout">
        <aside className="tsp-card tsp-hero">
          <div className="tsp-avatar">
            {getInitials(profile.fullName)}
            <span className="tsp-avatar-check"><IoCheckmark /></span>
          </div>
          <p className="tsp-name">{profile.fullName}</p>
          <span className="tsp-role">Tutor</span>
          <EditProfileButton role="Tutor" /> {/* [FRIEND-B1] */}
        </aside>

        <div className="tsp-main">
          <section className="tsp-card">
            <h3 className="tsp-section">Contact Information</h3>
            {renderItems(contactItems)}
          </section>

          <section className="tsp-card">
            <h3 className="tsp-section">Professional Details</h3>
            {renderItems(professionalItems)}
          </section>

          {/* [MARYAM-M6] appears once the profile is loaded */}
          {profile.teachingMode === "Visiting" && profile.outside && <OutsideRadiusCard {...profile.outside} />}
        </div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherProfile;
