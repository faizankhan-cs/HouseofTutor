import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR, API_STUDENT } from "../../assets/config";

function TeacherCancelClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reschedulingId, setReschedulingId] = useState(null);

  const [showSlotModal, setShowSlotModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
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
    if (!window.confirm("Are you sure you want to reschedule this session?")) return;
    try {
      setReschedulingId(requestId);
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_TUTOR}/reschedule`, { requestId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = response.data;

      if (result.autoScheduled) {
        alert(`Class automatically rescheduled.\n\nDay: ${result.data.day}\nTime: ${result.data.time}\nDate: ${result.data.classDate}`);
        fetchCancelledClasses();
      } else if (result.manualRequired) {
        alert(result.message || "No common slot found — please pick a slot manually.");
        setSelectedRequestId(requestId);
        await loadManualSlots(requestId, token);
      } else {
        alert(result.message || "Class rescheduled.");
      }
    } catch (error) {
      console.error("Reschedule error:", error);
      alert(error.response?.data?.message || "Unable to reschedule class.");
    } finally {
      setReschedulingId(null);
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
        requestType: "Reschedule",
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Schedule request sent to student successfully.");
      setShowSlotModal(false);
      fetchCancelledClasses();
    } catch (error) {
      console.error("Manual schedule error:", error);
      alert(error.response?.data?.message || "Failed to book manual selection slot.");
    } finally {
      setSubmittingSlot(false);
    }
  };

  return (
    <TeacherLayout currentScreen="teachercancelclasses" onNavigate={onNavigate}>
      <h2 className="scl-title">Cancelled Classes</h2>

      {loading ? (
        <p className="loader">Fetching cancelled classes...</p>
      ) : classes.length > 0 ? (
        classes.map((cls) => (
          <div className="ttc-card" key={cls.request_id}>
            <p className="ttc-time">{cls.class_date || "-"} | {cls.day ? `${cls.day}, ` : ""}{cls.time || "-"}</p>
            <p className="ttc-detail">Student: {cls.student_name}</p>
            <p className="ttc-detail">Subject: {cls.course_name}</p>
            <p className="ttc-detail">Status: {cls.status}</p>

            <div className="ttc-actions">
              <button
                className="ttc-btn"
                disabled={reschedulingId === cls.request_id}
                onClick={() => handleReschedule(cls.request_id)}
              >
                {reschedulingId === cls.request_id ? "Rescheduling..." : "Reschedule Class"}
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">You don't have any pending cancelled classes to reschedule right now.</p>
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

export default TeacherCancelClasses;
