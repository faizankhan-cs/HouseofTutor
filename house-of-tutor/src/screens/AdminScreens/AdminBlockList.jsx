import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";

function AdminBlockList({ onNavigate }) {
  const [blockedTutors, setBlockedTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlockedTutors();
  }, []);

  const fetchBlockedTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/blocked-tutors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBlockedTutors(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch blocked tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const restoreTutor = async (id) => {
    if (!window.confirm("Restore this tutor's account?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/restore-user/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Tutor restored successfully");
      fetchBlockedTutors();
    } catch (error) {
      console.error("Restore tutor error:", error);
      alert(error.response?.data?.message || "Unable to restore tutor");
    }
  };

  return (
    <AdminLayout currentScreen="adminblocklist" onNavigate={onNavigate}>
      <h2 className="admin-subject-title">Blocked Tutors</h2>

      {loading ? (
        <p className="loader">Loading blocked tutors...</p>
      ) : blockedTutors.length > 0 ? (
        blockedTutors.map((user) => (
          <div className="abl-card" key={user.id}>
            <div className="abl-top">
              <span className="abl-emoji">👨‍🏫</span>
              <div className="abl-info">
                <p className="abl-name">{user.fullName}</p>
                <p className="abl-subject">{user.email} — {user.location || "No location"}</p>
              </div>
            </div>
            <div className="abl-actions">
              <button className="abl-btn-restore" onClick={() => restoreTutor(user.id)}>
                <span className="abl-btn-icon">🔄</span> Restore
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No blocked tutors.</p>
      )}

    </AdminLayout>
  );
}

export default AdminBlockList;