import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoShieldOutline,
  IoSettingsOutline,
  IoMailOutline,
  IoCallOutline,
  IoCardOutline,
  IoLocationOutline,
  IoCopyOutline,
  IoRefreshOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const getInitials = (name) => {
  if (!name) return "T";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

function AdminBlockList({ onNavigate }) {
  const [blockedTutors, setBlockedTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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
    if (!await confirmDialog("Restore this tutor's account?")) return;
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

  const copyToClipboard = (value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
  };

  const filteredTutors = blockedTutors.filter((user) => {
    const q = search.toLowerCase();
    return (
      user.fullName?.toLowerCase().includes(q) ||
      String(user.id ?? "").includes(q) ||
      user.phone?.toLowerCase().includes(q) ||
      user.cnic?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout currentScreen="adminblocklist" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Blocked Tutors</h2>
        <p className="admin-subject-subtitle">Account Access Management</p>
      </div>

      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search by name, ID, phone, CNIC or email..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {!loading && (
        <span className="abl-total-badge">
          <IoShieldOutline /> {blockedTutors.length} Total Blocked
        </span>
      )}

      {loading ? (
        <p className="loader">Loading blocked tutors...</p>
      ) : filteredTutors.length > 0 ? (
        filteredTutors.map((user) => (
          <div className="abl-card" key={user.id}>
            <div className="abl-top">
              <div className="abl-identity">
                <span className="abl-avatar">{getInitials(user.fullName)}</span>
                <div>
                  <p className="abl-name">{user.fullName}</p>
                  <span className="abl-id-row">
                    <IoSettingsOutline /> ID: {user.id}
                  </span>
                </div>
              </div>
              <span className="admin-status-pill blocked">
                <span className="dot"></span> Blocked
              </span>
            </div>

            <div className="abl-detail-list">
              <div className="abl-detail-box">
                <span className="abl-detail-icon email"><IoMailOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Email Address</div>
                  <div className="abl-detail-value">{user.email || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(user.email)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon phone"><IoCallOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Phone Number</div>
                  <div className="abl-detail-value">{user.phone || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(user.phone)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon cnic"><IoCardOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">CNIC</div>
                  <div className="abl-detail-value">{user.cnic || "Not Available"}</div>
                </div>
                <button className="abl-copy-btn" onClick={() => copyToClipboard(user.cnic)}>
                  <IoCopyOutline />
                </button>
              </div>

              <div className="abl-detail-box">
                <span className="abl-detail-icon location"><IoLocationOutline /></span>
                <div className="abl-detail-content">
                  <div className="abl-detail-label">Location / Address</div>
                  <div className="abl-detail-value">{user.location || "Not Available"}</div>
                </div>
              </div>
            </div>

            <button className="abl-btn-restore" onClick={() => restoreTutor(user.id)}>
              <IoRefreshOutline /> Restore Tutor
            </button>
          </div>
        ))
      ) : (
        <p className="no-data">No blocked tutors.</p>
      )}

    </AdminLayout>
  );
}

export default AdminBlockList;
