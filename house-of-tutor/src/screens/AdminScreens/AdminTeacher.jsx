import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { API_ADMIN } from "../../assets/config";
import {
  FaUser, FaRegClock, FaEnvelope, FaPhoneAlt, FaIdCard, FaBriefcase,
  FaCompass, FaEye, FaRegCheckCircle, FaRegTimesCircle, FaBan
} from "react-icons/fa";
import { confirmDialog } from "../../components/notifier";

function InfoRow({ icon, label, value }) {
  return (
    <div className="tdir-info-row">
      <div className="tdir-info-icon">{icon}</div>
      <div className="tdir-info-text">
        <p className="tdir-info-label">{label}</p>
        <p className="tdir-info-value">{value || "—"}</p>
      </div>
    </div>
  );
}

function AdminTeacher({ onNavigate }) {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/all-tutors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const doAction = async (action, tutorId, label) => {
    if (!await confirmDialog(`Are you sure you want to ${label.toLowerCase()} this tutor?`)) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_ADMIN}/${action}-tutor/${tutorId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || `Tutor ${label.toLowerCase()}ed successfully.`);
      fetchTutors();
    } catch (error) {
      console.error(`${action} tutor error:`, error);
      alert(error.response?.data?.message || `Unable to ${label.toLowerCase()} tutor.`);
    }
  };

  return (
    <AdminLayout currentScreen="adminteacher" onNavigate={onNavigate}>

      <div className="tdir-header">
        <div>
          <h2 className="tdir-title">Tutor Directory</h2>
          <p className="tdir-subtitle">Manage and approve partner tutors</p>
        </div>
      </div>

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : teachers.length > 0 ? (
        teachers.map((teacher) => (
          <div className="tdir-card" key={teacher.tutorId}>
            <div className="tdir-top">
              <div className="tdir-avatar"><FaUser /></div>
              <div className="tdir-identity">
                <p className="tdir-name">{teacher.fullName}</p>
                <p className="tdir-qualification">{teacher.qualification}</p>
              </div>
              <span className="tdir-status"><FaRegClock /> {teacher.status}</span>
            </div>

            <div className="tdir-divider" />

            <InfoRow icon={<FaEnvelope />} label="Email Address" value={teacher.email} />
            <InfoRow icon={<FaPhoneAlt />} label="Phone Number" value={teacher.phone} />
            <InfoRow icon={<FaIdCard />} label="CNIC Number" value={teacher.cnic} />
            <InfoRow icon={<FaBriefcase />} label="Experience" value={`${teacher.experience ?? 0} Years`} />
            <InfoRow icon={<FaCompass />} label="Teaching Radius" value={`${teacher.radius ?? 0} km`} />

            <div className="tdir-location">
              <div className="tdir-location-col">
                <p className="tdir-location-label">Latitude</p>
                <p className="tdir-location-value">{teacher.latitude ?? "—"}</p>
              </div>
              <div className="tdir-location-col">
                <p className="tdir-location-label">Longitude</p>
                <p className="tdir-location-value">{teacher.longitude ?? "—"}</p>
              </div>
            </div>

            <div className="tdir-actions">
              <button className="tdir-btn tdir-btn-view" onClick={() => navigate(`/admin-tutor-detail/${teacher.tutorId}`)}><FaEye /> View</button>
              <button className="tdir-btn tdir-btn-approve" onClick={() => doAction("approve", teacher.tutorId, "Approve")}><FaRegCheckCircle /> Approve</button>
              <button className="tdir-btn tdir-btn-reject" onClick={() => doAction("reject", teacher.tutorId, "Reject")}><FaRegTimesCircle /> Reject</button>
              <button className="tdir-btn tdir-btn-block" onClick={() => doAction("block", teacher.tutorId, "Block")}><FaBan /> Block</button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No pending tutor approvals.</p>
      )}

    </AdminLayout>
  );
}

export default AdminTeacher;