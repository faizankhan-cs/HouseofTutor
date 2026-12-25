import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  IoCloseCircleOutline, IoTimeOutline, IoRepeat, IoCheckmarkDoneCircleOutline,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";
import CancellationList from "../../components/CancellationList"; // [FRIEND-B4]

function TeacherCancelClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reschedulingId, setReschedulingId] = useState(null);

  const [showSlotModal, setShowSlotModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [actionType, setActionType] = useState("Reschedule");
  const [submittingSlot, setSubmittingSlot] = useState(false);

  useEffect(() => {
    fetchCancelledClasses();
  }, []);

  const fetchCancelledClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/cancel-classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching cancelled classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async (requestId) => {
    if (!await confirmDialog("Are you sure you want to reschedule this session?")) return;
    await startSchedule(requestId, "Reschedule");
  };

  // Tutor picks one of the backend-provided slots (day, time, classDate),
  // then sends a create-reschedule / create-preschedule request to the student.
  const startSchedule = async (requestId, type) => {
    try {
      setReschedulingId(requestId);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/available-slots/${requestId}/${type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedRequestId(requestId);
      setActionType(type);
      setAvailableSlots(
        Array.isArray(response.data?.availableSlots) ? response.data.availableSlots : []
      );
      setSelectedSlot(null);
      setShowSlotModal(true);
    } catch (error) {
      console.error("Load available slots error:", error);
      alert(error.response?.data?.message || "Failed to fetch available slots.");
    } finally {
      setReschedulingId(null);
    }
  };

  const submitSlot = async () => {
    if (!selectedSlot) return alert("Please select a slot.");

    try {
      setSubmittingSlot(true);
      const token = localStorage.getItem("token");
      const endpoint = actionType === "Reschedule" ? "create-reschedule" : "create-preschedule";
      const response = await axios.post(`${API_TUTOR}/${endpoint}`, {
        ParentRequestId: selectedRequestId,
        Day: selectedSlot.day,
        Time: selectedSlot.time,
        NewClassDate: selectedSlot.classDate,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Schedule request sent to student successfully.");
      setShowSlotModal(false);
      fetchCancelledClasses();
    } catch (error) {
      console.error("Schedule request error:", error);
      const data = error.response?.data;
      alert((typeof data === "string" ? data : data?.message) || "Failed to send schedule request.");
    } finally {
      setSubmittingSlot(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <TeacherLayout currentScreen="teachercancelclasses" onNavigate={onNavigate}>
      <CancellationList role="tutor" />
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Cancelled Classes</h2>
          <p className="tdc-subtitle">Cancelled sessions you can reschedule with your students</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {classes.length} {classes.length === 1 ? "class" : "classes"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCloseCircleOutline />
          <p>Fetching cancelled classes...</p>
        </div>
      ) : classes.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th className="tdc-col-left">Student</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls.request_id}>
                  <td className="tdc-nowrap">
                    <div className="tdc-strong">{formatDate(cls.class_date)}</div>
                    <div className="tas2-muted">{cls.day}</div>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {cls.time || "-"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(cls.student_name)}</div>
                      <span className="tdc-name">{cls.student_name}</span>
                    </div>
                  </td>
                  <td className="tdc-strong">{cls.course_name}</td>
                  <td>
                    <span className="tas2-grade tas2-grade-d">{cls.status || "Cancelled"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <div className="tdc-actions">
                      <button
                        className="tdc-btn tdc-btn-primary"
                        disabled={reschedulingId === cls.request_id}
                        onClick={() => handleReschedule(cls.request_id)}
                      >
                        <IoRepeat /> {reschedulingId === cls.request_id ? "Rescheduling..." : "Reschedule Class"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoCheckmarkDoneCircleOutline />
          <p>You don't have any pending cancelled classes to reschedule right now.</p>
        </div>
      )}

      {showSlotModal && (
        <div className="custom-modal-overlay" onClick={() => !submittingSlot && setShowSlotModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Select Available Slot</h3>
            <p className="scl-modal-subtitle">Choose a manual fallback slot to request a reschedule.</p>

            {availableSlots.length > 0 ? (
              <div className="scl-slot-list">
                {availableSlots.map((slot, i) => (
                  <div
                    key={i}
                    className={`scl-slot-item ${selectedSlot === slot ? "scl-slot-selected" : ""}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot.day} — {String(slot.classDate || "").slice(0, 10)} — {slot.time}
                  </div>
                ))}
              </div>
            ) : (
              <p className="scl-no-slots">No alternative slots available.</p>
            )}


            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={submitSlot} disabled={submittingSlot}>
                {submittingSlot ? "Sending..." : "Confirm"}
              </button>
              <button className="td-cancel-btn" onClick={() => setShowSlotModal(false)} disabled={submittingSlot}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

export default TeacherCancelClasses;
