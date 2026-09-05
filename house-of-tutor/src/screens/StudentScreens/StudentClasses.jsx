import React, { useState, useEffect } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // "reschedule" | "preschedule"
  const [selectedClass, setSelectedClass] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/all-classes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      setClasses(result.data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching classes:", error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
    return `${yyyy}-${mm}-${dd} (${weekday})`;
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("reject") || s.includes("cancel")) return "scl-status scl-status-rejected";
    if (s.includes("pending")) return "scl-status scl-status-pending";
    return "scl-status scl-status-accepted";
  };

  const openModal = async (cls, type) => {
    setSelectedClass(cls);
    setModalType(type);
    setSelectedSlot(null);
    setNewDate("");
    setShowModal(true);

    // Fetch tutor's available slots for this class
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_STUDENT}/available-slots/${cls.request_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAvailableSlots(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching slots:", err);
      setAvailableSlots([]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSlot) return alert("Please select a time slot.");
    if (!newDate) return alert("Please select a date.");

    const token = localStorage.getItem("token");
    const endpoint = modalType === "reschedule"
      ? `${API_STUDENT}/create-reschedule`
      : `${API_STUDENT}/create-preschedule`;

    setSubmitting(true);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ParentRequestId: selectedClass.request_id,
          Day: selectedSlot.day,
          Time: selectedSlot.time,
          NewClassDate: newDate,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message || "Request sent successfully!");
        setShowModal(false);
        fetchClasses();
      } else {
        alert(data.message || "Request failed.");
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout currentScreen="studentclasses" onNavigate={onNavigate}>
      <h2 className="scl-title">Your Classes</h2>

      {loading ? (
        <p>Loading your schedule...</p>
      ) : classes.length > 0 ? (
        classes.map((cls) => (
          <div className="scl-card" key={cls.request_id}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{cls.course_name}</h3>
                {cls.status && (
                  <span className={getStatusClass(cls.status)}>{cls.status}</span>
                )}
              </div>

              <p className="scl-tutor-name">Tutor: {cls.tutor_name}</p>

              <div className="scl-datetime">
                <span className="scl-icon">📅</span>
                <span className="scl-date-text">{formatDate(cls.class_date)}</span>
              </div>

              <div className="scl-datetime">
                <span className="scl-icon">🕒</span>
                <span className="scl-time-text">{cls.time}</span>
              </div>

              {cls.request_type && (
                <p className="scl-type-text">Type: {cls.request_type}</p>
              )}

              <div className="scl-actions">
                <button
                  className="scl-action-btn"
                  onClick={() => openModal(cls, "reschedule")}
                >
                  Re-Schedule
                </button>
                <button
                  className="scl-action-btn"
                  onClick={() => openModal(cls, "preschedule")}
                >
                  Pre-Schedule
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No classes found.</p>
      )}

      {/* Re/Pre-Schedule Modal */}
      {showModal && (
        <div className="custom-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">
              {modalType === "reschedule" ? "Re-Schedule Class" : "Pre-Schedule Class"}
            </h3>
            <p className="scl-modal-subtitle">
              {selectedClass?.course_name} — currently on {formatDate(selectedClass?.class_date)} at {selectedClass?.time}
            </p>

            <label className="td-modal-label">Select New Time Slot</label>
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
              <p className="scl-no-slots">No available slots found for this tutor.</p>
            )}

            <label className="td-modal-label">Select New Date</label>
            <input
              type="date"
              className="td-modal-input"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />

            <div className="td-modal-actions">
              <button
                className="td-save-btn"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Sending..." : "Confirm"}
              </button>
              <button
                className="td-cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentClasses;