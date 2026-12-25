import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoChatbubbleEllipsesOutline,
  IoStarOutline,
  IoStar,
  IoThumbsUpOutline,
  IoPersonOutline,
  IoTrashOutline,
  IoPersonCircleOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const getInitials = (name) => {
  if (!name) return "S";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const RATING_FILTERS = ["All", "5", "4", "3", "2", "1"];

function AdminFeedback({ onNavigate }) {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-feedback`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedbacks(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch feedback error:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteFeedback = async (id) => {
    if (!await confirmDialog("Delete this feedback permanently?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`${API_ADMIN}/delete-feedback/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Feedback deleted successfully");
      fetchFeedback();
    } catch (error) {
      console.error("Delete feedback error:", error);
      alert(error.response?.data?.message || "Unable to delete feedback");
    }
  };

  const filteredFeedback = feedbacks.filter((fb) => {
    const matchesSearch =
      fb.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      fb.tutorName?.toLowerCase().includes(search.toLowerCase()) ||
      fb.courseName?.toLowerCase().includes(search.toLowerCase());
    const matchesRating = ratingFilter === "All" || fb.rating === Number(ratingFilter);
    return matchesSearch && matchesRating;
  });

  const avgRating = feedbacks.length > 0
    ? (feedbacks.reduce((sum, fb) => sum + (fb.rating || 0), 0) / feedbacks.length).toFixed(1)
    : "0.0";

  const positivePct = feedbacks.length > 0
    ? Math.round((feedbacks.filter((fb) => (fb.rating || 0) >= 4).length / feedbacks.length) * 100)
    : 0;

  return (
    <AdminLayout currentScreen="adminfeedback" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Feedback Management</h2>
        <p className="admin-subject-subtitle">Review student ratings and detailed feedback</p>
      </div>

      <div className="afb-stat-grid">
        <div className="afb-stat-tile">
          <span className="afb-stat-icon reviews"><IoChatbubbleEllipsesOutline /></span>
          <span className="afb-stat-value">{feedbacks.length}</span>
          <span className="afb-stat-label">Total Reviews</span>
        </div>
        <div className="afb-stat-tile">
          <span className="afb-stat-icon rating"><IoStarOutline /></span>
          <span className="afb-stat-value">{avgRating}</span>
          <span className="afb-stat-label">Avg Rating</span>
        </div>
        <div className="afb-stat-tile">
          <span className="afb-stat-icon positive"><IoThumbsUpOutline /></span>
          <span className="afb-stat-value">{positivePct}%</span>
          <span className="afb-stat-label">Positive</span>
        </div>
      </div>

      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search by student, tutor, or keywords..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="aac-filter-row">
        {RATING_FILTERS.map((f) => (
          <button
            key={f}
            className={`aac-filter-pill ${ratingFilter === f ? "active" : ""}`}
            onClick={() => setRatingFilter(f)}
          >
            {f === "All" ? "All" : `${f} ★`}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="loader">Loading feedback...</p>
      ) : filteredFeedback.length > 0 ? (
        filteredFeedback.map((fb) => (
          <div className="afb-card" key={fb.id}>
            <div className="afb-top">
              <div className="afb-identity">
                <span className="admin-avatar-circle">{getInitials(fb.studentName)}</span>
                <div className="afb-info">
                  <p className="afb-student">{fb.studentName}</p>
                  <span className="afb-tutor">
                    <IoPersonOutline /> Tutor: {fb.tutorName}
                  </span>
                </div>
              </div>
              <button className="afb-delete-icon-btn" onClick={() => deleteFeedback(fb.id)}>
                <IoTrashOutline />
              </button>
            </div>

            {fb.feedbackBy && (
              <span className="afb-by-badge">
                <IoPersonCircleOutline /> By: {fb.feedbackBy}
              </span>
            )}

            <p className="afb-review">{fb.feedbackText}</p>

            <hr className="afb-divider" />

            <div className="afb-bottom-row">
              <div className="afb-stars">
                {Array.from({ length: 5 }).map((_, i) =>
                  i < (fb.rating || 0) ? <IoStar key={i} /> : <IoStarOutline key={i} />
                )}
              </div>
              <span className="afb-score-pill">{(fb.rating || 0).toFixed(1)} / 5</span>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No feedback found.</p>
      )}

    </AdminLayout>
  );
}

export default AdminFeedback;
