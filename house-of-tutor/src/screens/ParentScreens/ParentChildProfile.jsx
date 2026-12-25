import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  IoCheckmark, IoMail, IoCall, IoIdCard, IoLocation, IoLocateOutline, IoCompassOutline, IoPersonOutline,
} from "react-icons/io5";
import ChildLayout from "../../components/ChildLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildProfile({ onNavigate }) {
  const { studentId } = useParams();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [studentId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-profile/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChild(response.data);
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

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
    <ChildLayout studentId={studentId} currentScreen="childprofile" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Child Profile</h2>
          <p className="tdc-subtitle">Personal, contact and location details</p>
        </div>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPersonOutline />
          <p>Fetching child profile...</p>
        </div>
      ) : child ? (
        <div className="tsp-layout tsp-prominent">
          <aside className="tsp-card tsp-hero">
            <div className="tsp-avatar">
              {getInitials(child.fullName)}
              <span className="tsp-avatar-check"><IoCheckmark /></span>
            </div>
            <p className="tsp-name">{child.fullName}</p>
            <span className="tsp-role">Student</span>
          </aside>

          <div className="tsp-main">
            <section className="tsp-card">
              <h3 className="tsp-section">Contact Information</h3>
              {renderItems([
                { icon: <IoMail />, label: "Email Address", value: child.email || "Not Provided" },
                { icon: <IoCall />, label: "Phone Number", value: child.phone || "Not Available" },
                { icon: <IoIdCard />, label: "CNIC / National ID", value: child.cnic || "Not Provided" },
              ])}
            </section>

            <section className="tsp-card">
              <h3 className="tsp-section">Location Details</h3>
              {renderItems([
                { icon: <IoLocation />, label: "City / Location", value: child.location || "Location not available" },
                { icon: <IoLocateOutline />, label: "Latitude", value: child.latitude ?? "N/A" },
                { icon: <IoCompassOutline />, label: "Longitude", value: child.longitude ?? "N/A" },
              ])}
            </section>
          </div>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoPersonOutline />
          <p>We couldn't retrieve the requested child profile.</p>
        </div>
      )}
    </ChildLayout>
  );
}

export default ParentChildProfile;
