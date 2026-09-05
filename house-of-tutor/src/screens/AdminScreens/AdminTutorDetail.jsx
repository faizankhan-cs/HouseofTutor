import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminTutorDetail({ onNavigate }) {
  const { tutorId } = useParams();
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutor();
  }, [tutorId]);

  const fetchTutor = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_ADMIN}/tutor/${tutorId}`);
      setTutor(response.data);
    } catch (error) {
      console.error("Fetch tutor detail error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout currentScreen="admintutordetail" onNavigate={onNavigate}>
      <h2 className="admin-subject-title">Tutor Profile</h2>

      {loading ? (
        <p className="loader">Loading tutor details...</p>
      ) : tutor ? (
        <div className="tpr-wrapper">
          <div className="tpr-field">
            <label className="tpr-label">Full Name:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.fullName}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Email:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.email}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Contact Number:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.phone}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">CNIC:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.cnic}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Qualification:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.qualification}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Experience:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.experience} years</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Location:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.location} (radius {tutor.radius} km)</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Status:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.status}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Subjects Taught:</label>
            <div className="tpr-input-box"><p className="tpr-value">{(tutor.subjects || []).join(", ") || "None"}</p></div>
          </div>
          <div className="tpr-field">
            <label className="tpr-label">Rating:</label>
            <div className="tpr-input-box"><p className="tpr-value">{tutor.rating} ({tutor.totalReviews} reviews)</p></div>
          </div>
        </div>
      ) : (
        <p className="no-data">Tutor not found.</p>
      )}
    </AdminLayout>
  );
}

export default AdminTutorDetail;
