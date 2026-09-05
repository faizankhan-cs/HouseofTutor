import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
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

  return (
    <ParentLayout currentScreen="parentchildprofile" onNavigate={onNavigate}>
      <h2 className="scl-title">Child Profile</h2>

      {loading ? (
        <p className="loader">Fetching child profile...</p>
      ) : child ? (
        <div className="tpr-wrapper">
          <div className="tpr-field">
            <label className="tpr-label">Full Name:</label>
            <div className="tpr-input-box"><p className="tpr-value">{child.fullName}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Email:</label>
            <div className="tpr-input-box"><p className="tpr-value">{child.email || "Not Provided"}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Phone Number:</label>
            <div className="tpr-input-box"><p className="tpr-value">{child.phone || "Not Available"}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">CNIC:</label>
            <div className="tpr-input-box"><p className="tpr-value">{child.cnic || "Not Provided"}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Location:</label>
            <div className="tpr-input-box"><p className="tpr-value">{child.location || "Location not available"}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Coordinates:</label>
            <div className="tpr-input-box">
              <p className="tpr-value">
                {child.latitude != null && child.longitude != null ? `${child.latitude}, ${child.longitude}` : "N/A"}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <p className="no-data">We couldn't retrieve the requested child profile.</p>
      )}
    </ParentLayout>
  );
}

export default ParentChildProfile;
