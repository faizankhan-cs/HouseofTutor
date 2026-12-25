import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { IoCheckmarkCircleOutline } from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const getInitials = (name) => {
  if (!name) return "T";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

function AdminApprovedTutors({ onNavigate }) {
  const navigate = useNavigate();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    fetchApprovedTutors();
  }, []);

  const fetchApprovedTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/approved-tutors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTutors(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch approved tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id, name) => {
    if (!await confirmDialog(`Are you sure you want to reject ${name || "this tutor"}?`)) return;
    try {
      setActionId(id);
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/reject-tutor/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Tutor rejected successfully.");
      setTutors((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Reject tutor error:", error);
      alert(error.response?.data?.message || "Unable to reject tutor.");
    } finally {
      setActionId(null);
    }
  };

  const handleBlock = async (id, name) => {
    if (!await confirmDialog(`Are you sure you want to block ${name || "this tutor"}?`)) return;
    try {
      setActionId(id);
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/block-tutor/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Tutor blocked successfully.");
      setTutors((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Block tutor error:", error);
      alert(error.response?.data?.message || "Unable to block tutor.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <AdminLayout currentScreen="adminapprovedtutors" onNavigate={onNavigate}>
      <h2 className="scl-title">Approved Tutors</h2>

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : tutors.length > 0 ? (
        tutors.map((tutor) => {
          const busy = actionId === tutor.id;
          return (
            <div className="admin-teacher-card" key={tutor.id}>
              <div className="admin-teacher-top">
                <span className="admin-avatar-circle">{getInitials(tutor.fullName)}</span>
                <div>
                  <p className="admin-teacher-name">{tutor.fullName}</p>
                  <span className="admin-status-pill approved">
                    <span className="dot"></span> {tutor.status || "Approved"}
                  </span>
                </div>
              </div>

              <div className="admin-status-box">
                <IoCheckmarkCircleOutline />
                <div>
                  <p className="admin-status-box-label">Status</p>
                  <p className="admin-status-box-value">{tutor.status || "Approved"}</p>
                </div>
              </div>

              <div className="admin-teacher-actions">
                <button className="admin-btn-view" onClick={() => navigate(`/admin-tutor-detail/${tutor.id}`)}>View</button>
                <button className="admin-btn-reject" disabled={busy} onClick={() => handleReject(tutor.id, tutor.fullName)}>Reject</button>
                <button className="admin-btn-block" disabled={busy} onClick={() => handleBlock(tutor.id, tutor.fullName)}>Block</button>
              </div>
            </div>
          );
        })
      ) : (
        <p className="no-data">There are currently no approved tutors in the directory.</p>
      )}
    </AdminLayout>
  );
}

export default AdminApprovedTutors;
