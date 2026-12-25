import React, { useEffect, useState } from "react";
import {
  IoCheckmark, IoMail, IoCall, IoIdCard, IoLocation, IoLocateOutline, IoCompassOutline,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import EditProfileButton from "../../components/EditProfileButton"; // [FRIEND-B1]
import { API_STUDENT } from "../../assets/config";

function StudentProfile({ onNavigate }) {
  const [profile, setProfile] = useState({
    fullName: "Loading...",
    email: "",
    cnic: "",
    contact: "",
    location: "",
    latitude: "",
    longitude: "",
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
            location: data.location || "N/A",
            latitude: data.latitude != null ? data.latitude : "N/A",
            longitude: data.longitude != null ? data.longitude : "N/A",
          });
        } else {
          setProfile((p) => ({ ...p, fullName: "Could not load profile" }));
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
        setProfile((p) => ({ ...p, fullName: "Could not load profile" }));
      }
    };

    fetchProfile();
  }, []);

  const getInitials = (name) => {
    if (!name || name === "Loading...") return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const contactItems = [
    { icon: <IoMail />, label: "Email Address", value: profile.email },
    { icon: <IoCall />, label: "Phone Number", value: profile.contact },
    { icon: <IoIdCard />, label: "CNIC / National ID", value: profile.cnic },
  ];

  const locationItems = [
    { icon: <IoLocation />, label: "City / Location", value: profile.location },
    { icon: <IoLocateOutline />, label: "Latitude", value: profile.latitude },
    { icon: <IoCompassOutline />, label: "Longitude", value: profile.longitude },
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
    <StudentLayout currentScreen="studentprofile" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">My Profile</h2>
          <p className="tdc-subtitle">Your personal and location details</p>
        </div>
      </div>

      <div className="tsp-layout tsp-prominent">
        <aside className="tsp-card tsp-hero">
          <div className="tsp-avatar">
            {getInitials(profile.fullName)}
            <span className="tsp-avatar-check"><IoCheckmark /></span>
          </div>
          <p className="tsp-name">{profile.fullName}</p>
          <span className="tsp-role">Student</span>
          <EditProfileButton role="Student" /> {/* [FRIEND-B1] */}
        </aside>

        <div className="tsp-main">
          <section className="tsp-card">
            <h3 className="tsp-section">Contact Information</h3>
            {renderItems(contactItems)}
          </section>

          <section className="tsp-card">
            <h3 className="tsp-section">Location Details</h3>
            {renderItems(locationItems)}
          </section>
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentProfile;
