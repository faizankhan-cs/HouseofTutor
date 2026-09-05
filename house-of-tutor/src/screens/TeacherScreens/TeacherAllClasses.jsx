import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR, API_STUDENT } from "../../assets/config";

function TeacherAllClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Manual slot-picker modal (fallback when auto-schedule can't find a common slot)
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [actionType, setActionType] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [submittingSlot, setSubmittingSlot] = useState(false);

  useEffect(() => {
    fetchAllClasses();
  }, []);

  const fetchAllClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/all-classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const heldClass = async (requestId) => {
    try {
      setProcessingId(requestId);
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_TUTOR}/complete-class/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Class marked as completed.");
      fetchAllClasses();
    } catch (error) {
      console.error("Complete class error:", error);
      alert(error.response?.data?.message || "Failed to mark class as completed.");
    } finally {
      setProcessingId(null);
    }
  };

  const cancelClass = async (requestId) => {
    if (!window.confirm("Are you sure you want to cancel this class session?")) return;
    try {
      setProcessingId(requestId);
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_TUTOR}/cancel-class/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Class has been cancelled.");
      fetchAllClasses();
    } catch (error) {
      console.error("Cancel class error:", error);
      alert(error.response?.data?.message || "Failed to cancel class.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleScheduleProcess = async (requestId, type) => {
    try {
      setProcessingId(requestId);
      const token = localStorage.getItem("token");
      const endpoint = type === "Reschedule" ? "reschedule" : "preschedule";

      const response = await axios.post(`${API_TUTOR}/${endpoint}`, { requestId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = response.data;

      if (result.autoScheduled) {
        alert(result.message || "Class automatically updated!");
        fetchAllClasses();
      } else if (result.manualRequired) {
        alert(result.message || "No common slot found — please pick a slot manually.");
        setSelectedRequestId(requestId);
        setActionType(type);
        await loadManualSlots(requestId, token);
      }
    } catch (error) {
      console.error("Schedule process error:", error);
      alert(error.response?.data?.message || "Operation failed");
    } finally {
      setProcessingId(null);
    }
  };

  const loadManualSlots = async (requestId, token) => {
    try {
      const response = await axios.get(`${API_STUDENT}/available-slots/${requestId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailableSlots(Array.isArray(response.data) ? response.data : []);
      setSelectedSlot(null);
      setSelectedDate("");
      setShowSlotModal(true);
    } catch (error) {
      console.error("Load manual slots error:", error);
      alert("Failed to fetch alternative available slots");
    }
  };

  const submitManualSlot = async () => {
    if (!selectedSlot) return alert("Please select a slot.");
    if (!selectedDate) return alert("Please select a date.");

    try {
      setSubmittingSlot(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_TUTOR}/manual-schedule`, {
        requestId: selectedRequestId,
        day: selectedSlot.day,
        time: selectedSlot.time,
        classDate: selectedDate,
        requestType: actionType,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Schedule request sent to student successfully.");
      setShowSlotModal(false);
      fetchAllClasses();
    } catch (error) {
      console.error("Manual schedule error:", error);
      alert(error.response?.data?.message || "Failed to book manual selection slot.");
    } finally {
      setSubmittingSlot(false);
    }
  };

  return (
    <TeacherLayout currentScreen="teacherallclasses" onNavigate={onNavigate}>
      <div className="treq-scroll-wrapper">
        <h2 className="tpr-title" style={{textAlign: 'center', margin: '15px 0'}}>My Scheduled Classes</h2>

        {loading ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>Loading classes...</p>
        ) : classes.length === 0 ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>No scheduled classes found.</p>
        ) : (
          classes.map((cls, index) => (
            <div className="ttc-card" key={cls.request_id || index}>
              <p className="ttc-time">
                {cls.class_date ? new Date(cls.class_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : "N/A"} | {cls.time || "No Time Set"}
              </p>
              <p className="ttc-detail">Student: {cls.student_name}</p>
              <p className="ttc-detail">Subject: {cls.course_name}</p>
              {cls.request_type && <p className="ttc-detail">Type: {cls.request_type}</p>}

              {processingId === cls.request_id ? (
                <p className="ttc-detail">Updating...</p>
              ) : (
                <div className="ttc-actions">
                  <button className="ttc-btn" onClick={() => heldClass(cls.request_id)}>Complete</button>
                  <button className="ttc-btn" style={{backgroundColor: '#e74c3c'}} onClick={() => cancelClass(cls.request_id)}>Cancel</button>
                  <button className="ttc-btn" onClick={() => handleScheduleProcess(cls.request_id, "Reschedule")}>Reschedule</button>
                  <button className="ttc-btn" onClick={() => handleScheduleProcess(cls.request_id, "Preschedule")}>Preschedule</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showSlotModal && (
        <div className="custom-modal-overlay" onClick={() => !submittingSlot && setShowSlotModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Select Available Slot</h3>
            <p className="scl-modal-subtitle">
              Choose a manual fallback slot to request a {actionType.toLowerCase()}.
            </p>

            {availableSlots.length > 0 ? (
              <div className="scl-slot-list">
                {availableSlots.map((slot, i) => (
                  <div
                    key={i}
                    className={`scl-slot-item ${selectedSlot === slot ? "scl-slot-selected" : ""}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot.day} — {slot.time}
                  </div>
                ))}
              </div>
            ) : (
              <p className="scl-no-slots">No alternative slots available.</p>
            )}

            <label className="td-modal-label">Select New Date</label>
            <input
              type="date"
              className="td-modal-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={submitManualSlot} disabled={submittingSlot}>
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

export default TeacherAllClasses;
