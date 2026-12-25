import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  IoStarOutline,
  IoChatbubbleEllipsesOutline,
  IoBriefcaseOutline,
  IoMailOutline,
  IoCallOutline,
  IoCardOutline,
  IoLocationOutline,
  IoRibbonOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

const getInitials = (name) => {
  if (!name) return "T";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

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

  const statusKey = (tutor?.status || "").toLowerCase();

  return (
    <AdminLayout currentScreen="admintutordetail" onNavigate={onNavigate}>
      <h2 className="admin-subject-title" style={{ marginBottom: 20 }}>Tutor Profile</h2>

      {loading ? (
        <p className="loader">Loading tutor details...</p>
      ) : tutor ? (
        <>
          <div className="atd-profile-header">
            <span className="admin-avatar-circle atd-avatar-lg">{getInitials(tutor.fullName)}</span>
            <div>
              <p className="atd-profile-name">{tutor.fullName}</p>
              <span className={`admin-status-pill ${statusKey}`}>
                <span className="dot"></span> {tutor.status}
              </span>

              <div className="atd-subject-row" style={{ marginTop: 10 }}>
                {(tutor.subjects || []).length > 0 ? (
                  tutor.subjects.map((subject, i) => (
                    <span className="atd-subject-chip" key={i}>{subject}</span>
                  ))
                ) : (
                  <p className="no-data" style={{ padding: 0 }}>No subjects assigned.</p>
                )}
              </div>
            </div>
          </div>

          <div className="afb-stat-grid">
            <div className="afb-stat-tile">
              <span className="afb-stat-icon rating"><IoStarOutline /></span>
              <span className="afb-stat-value">{(tutor.rating || 0).toFixed(1)}</span>
              <span className="afb-stat-label">Rating</span>
            </div>
            <div className="afb-stat-tile">
              <span className="afb-stat-icon reviews"><IoChatbubbleEllipsesOutline /></span>
              <span className="afb-stat-value">{tutor.totalReviews}</span>
              <span className="afb-stat-label">Reviews</span>
            </div>
            <div className="afb-stat-tile">
              <span className="afb-stat-icon experience"><IoBriefcaseOutline /></span>
              <span className="afb-stat-value">{tutor.experience}</span>
              <span className="afb-stat-label">Yrs Experience</span>
            </div>
          </div>

          <p className="atd-section-title" style={{ marginTop: 0 }}>Contact & Details</p>
          <div className="atd-detail-grid">
            <div className="abl-detail-box">
              <span className="abl-detail-icon email"><IoMailOutline /></span>
              <div className="abl-detail-content">
                <div className="abl-detail-label">Email Address</div>
                <div className="abl-detail-value">{tutor.email || "Not Available"}</div>
              </div>
            </div>

            <div className="abl-detail-box">
              <span className="abl-detail-icon phone"><IoCallOutline /></span>
              <div className="abl-detail-content">
                <div className="abl-detail-label">Phone Number</div>
                <div className="abl-detail-value">{tutor.phone || "Not Available"}</div>
              </div>
            </div>

            <div className="abl-detail-box">
              <span className="abl-detail-icon cnic"><IoCardOutline /></span>
              <div className="abl-detail-content">
                <div className="abl-detail-label">CNIC</div>
                <div className="abl-detail-value">{tutor.cnic || "Not Available"}</div>
              </div>
            </div>

            <div className="abl-detail-box">
              <span className="abl-detail-icon qualification"><IoRibbonOutline /></span>
              <div className="abl-detail-content">
                <div className="abl-detail-label">Qualification</div>
                <div className="abl-detail-value">{tutor.qualification || "Not Available"}</div>
              </div>
            </div>

            <div className="abl-detail-box atd-span-2">
              <span className="abl-detail-icon location"><IoLocationOutline /></span>
              <div className="abl-detail-content">
                <div className="abl-detail-label">Location</div>
                <div className="abl-detail-value">
                  {tutor.location || "Not Available"}{tutor.radius != null ? ` (radius ${tutor.radius} km)` : ""}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <p className="no-data">Tutor not found.</p>
      )}
    </AdminLayout>
  );
}

export default AdminTutorDetail;
