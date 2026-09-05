import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function ParentDashboard({ onNavigate }) {
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/my-children`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChildren(response.data || []);
    } catch (error) {
      console.error("Fetch children error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentdashboard" onNavigate={onNavigate}>
      <h2 className="scl-title">My Children</h2>
      <p className="scl-modal-subtitle" style={{ marginBottom: "16px" }}>
        Select a child profile to view academic details and metrics
      </p>

      {loading ? (
        <p className="loader">Loading profiles...</p>
      ) : children.length > 0 ? (
        children.map((child) => (
          <div
            className="scl-card"
            key={child.studentId}
            style={{ cursor: "pointer" }}
            onClick={() => navigate(`/parent-child-detail/${child.studentId}`)}
          >
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{child.fullName}</h3>
              </div>
              <p className="scl-tutor-name">CNIC: {child.cnic || "N/A"}</p>
              <p className="scl-type-text">{child.email}</p>
              <p className="scl-type-text">{child.phone || "No phone provided"}</p>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">There are no student profiles currently connected to your parent account.</p>
      )}
    </ParentLayout>
  );
}

export default ParentDashboard;
