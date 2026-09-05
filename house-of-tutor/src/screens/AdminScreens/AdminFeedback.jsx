import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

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
    if (!window.confirm("Delete this feedback permanently?")) return;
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

  return (
    <AdminLayout currentScreen="adminfeedback" onNavigate={onNavigate}>

      <div className="admin-card">
        <span className="admin-card-emoji">⭐</span>
        <div>
          <p className="admin-card-title">Total Feedback</p>
          <p className="admin-card-count">{feedbacks.length} (avg {avgRating})</p>
        </div>
      </div>

      <div className="admin-subject-header">
        <input
          type="text"
          className="td-modal-input"
          placeholder="Search by student, tutor, or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: "8px" }}
        />
        <select className="td-modal-input" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
          <option value="All">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {loading ? (
        <p className="loader">Loading feedback...</p>
      ) : filteredFeedback.length > 0 ? (
        filteredFeedback.map((fb) => (
          <div className="afb-card" key={fb.id}>
            <div className="afb-top">
              <div className="afb-info">
                <p className="afb-student">{fb.studentName}</p>
                <p className="afb-tutor">Tutor: {fb.tutorName} — Course: {fb.courseName}</p>
                <p className="afb-review">{fb.feedbackText}</p>
              </div>
              <div className="afb-right">
                <button className="afb-delete-btn" onClick={() => deleteFeedback(fb.id)}>Delete</button>
                <div className="afb-stars">{"⭐".repeat(fb.rating || 0)}</div>
                <p className="afb-score">{fb.date} {fb.time}</p>
              </div>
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