import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  IoTimeOutline, IoCalendarOutline,
  IoCheckmarkCircle, IoPlaySkipBack, IoRepeat, IoCloseCircle,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";
import ClassReportModal from "../../components/ClassReportModal"; // [TASK-11: Class attendance]

function TeacherTodayClass({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [reportRequestId, setReportRequestId] = useState(null); // [TASK-11: Class attendance] class whose report window is open

  const [showSlotModal, setShowSlotModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [actionType, setActionType] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submittingSlot, setSubmittingSlot] = useState(false);

  useEffect(() => {
    fetchTodayClasses();
  }, []);

  const fetchTodayClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/today-classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching today's classes:", error);
    } finally {
      setLoading(false);
    }
  };

  // [TASK-11: Class attendance] "Complete" now opens the Topic + Present/Absent window.
  // Saving there completes the class (backend save-class-report); visiting tutors just confirm.
  const heldClass = (requestId) => {
    setReportRequestId(requestId);
  };

  const cancelClass = async (requestId) => {
    if (!await confirmDialog("Are you sure you want to cancel this class session?")) return;
    try {
      setProcessingId(requestId);
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_TUTOR}/cancel-class/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Class has been cancelled.");
      fetchTodayClasses();
    } catch (error) {
      console.error("Cancel class error:", error);
      alert(error.response?.data?.message || "Failed to cancel class.");
    } finally {
      setProcessingId(null);
    }
  };

  // Tutor picks one of the backend-provided slots (day, time, classDate),
  // then sends a create-reschedule / create-preschedule request to the student.
  const startSchedule = async (requestId, type) => {
    try {
      setProcessingId(requestId);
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
      setProcessingId(null);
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
      fetchTodayClasses();
    } catch (error) {
      console.error("Schedule request error:", error);
      const data = error.response?.data;
      alert((typeof data === "string" ? data : data?.message) || "Failed to send schedule request.");
    } finally {
      setSubmittingSlot(false);
    }
  };

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toISOString().split("T")[0];
  };

  return (
    <TeacherLayout currentScreen="teacher-todayclass" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Today's Classes</h2>
          <p className="tdc-subtitle">{todayLabel}</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {classes.length} {classes.length === 1 ? "class" : "classes"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>Loading classes...</p>
        </div>
      ) : classes.length === 0 ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>No classes scheduled today.</p>
        </div>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Time</th>
                <th className="tdc-col-left">Student</th>
                <th>Subject</th>
                <th>Class Type</th>
                <th>Day</th>
                <th>Date</th>
                <th className="tdc-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls, index) => (
                <tr key={cls.request_id || index}>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {cls.time || "Time Not Set"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(cls.student_name)}</div>
                      <span className="tdc-name">{cls.student_name}</span>
                    </div>
                  </td>
                  <td className="tdc-strong">{cls.course_name || "N/A"}</td>
                  <td><span className="tdc-type">{cls.request_type || "N/A"}</span></td>
                  <td className="tdc-nowrap">{cls.day || "N/A"}</td>
                  <td className="tdc-nowrap">{formatDate(cls.class_date) || "N/A"}</td>
                  <td className="tdc-nowrap">
                    {processingId === cls.request_id ? (
                      <p className="tdc-updating">Updating...</p>
                    ) : (
                      <div className="tdc-actions">
                        <button className="tdc-btn tdc-btn-primary" onClick={() => heldClass(cls.request_id)}>
                          <IoCheckmarkCircle /> Complete
                        </button>
                        <button className="tdc-btn tdc-btn-outline" onClick={() => startSchedule(cls.request_id, "Preschedule")}>
                          <IoPlaySkipBack /> Pre-Schedule
                        </button>
                        <button className="tdc-btn tdc-btn-outline" onClick={() => startSchedule(cls.request_id, "Reschedule")}>
                          <IoRepeat /> Re-Schedule
                        </button>
                        <button className="tdc-btn tdc-btn-danger" onClick={() => cancelClass(cls.request_id)}>
                          <IoCloseCircle /> Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showSlotModal && (
        <div className="custom-modal-overlay" onClick={() => !submittingSlot && setShowSlotModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Select Available Slot</h3>
            <p className="scl-modal-subtitle">
              Choose a new slot to request a {actionType.toLowerCase()}.
            </p>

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
      {/* [TASK-11: Class attendance] Topic + Present/Absent window */}
      {reportRequestId && (
        <ClassReportModal
          requestId={reportRequestId}
          onClose={() => setReportRequestId(null)}
          onSaved={() => { setReportRequestId(null); fetchTodayClasses(); }}
        />
      )}
    </TeacherLayout>
  );
}

export default TeacherTodayClass;
