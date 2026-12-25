import React, { useState, useEffect } from "react";
import { IoCalendarOutline, IoTimeOutline, IoRepeat, IoPlaySkipBack } from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";
import CancelClassButton from "../../components/CancelClass"; // [FRIEND-B4]
import CancellationList from "../../components/CancellationList";

function StudentClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // "reschedule" | "preschedule"
  const [selectedClass, setSelectedClass] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  // [TASK-16: Leave request]
  const [leaveClass, setLeaveClass] = useState(null);
  const [reason, setReason] = useState("");
  const [sendingLeave, setSendingLeave] = useState(false);
  const [cancelSent, setCancelSent] = useState(0); // [FRIEND-B4] reloads the list

  const canAskLeave = (cls) =>
    !cls.study_group_id &&
    String(cls.class_date || "").slice(0, 10) >= new Date().toLocaleDateString("en-CA") &&
    cls.leave_status !== "Pending" &&
    cls.leave_status !== "Approved";

  const sendLeave = async () => {
    try {
      setSendingLeave(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/request-leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ requestId: leaveClass.request_id, reason }),
      });
      const data = await response.json();
      alert(data.message || (response.ok ? "Leave request sent." : "Request failed."));
      if (response.ok) {
        setLeaveClass(null);
        fetchClasses();
      }
    } catch (error) {
      console.error("Leave request error:", error);
      alert("Something went wrong.");
    } finally {
      setSendingLeave(false);
    }
  };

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
    if (s.includes("reject") || s.includes("cancel")) return "tas2-grade tas2-grade-d";
    if (s.includes("pending")) return "tas2-grade tas2-grade-c";
    return "tas2-grade tas2-grade-a";
  };

  const prettyDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const weekday = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", { weekday: "long" });
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const openModal = async (cls, type) => {
    setSelectedClass(cls);
    setModalType(type);
    setSelectedSlot(null);
    setShowModal(true);

    // Fetch tutor's available slots for this class
    try {
      const token = localStorage.getItem("token");
      const slotType = type === "reschedule" ? "Reschedule" : "Preschedule";
      const res = await fetch(`${API_STUDENT}/available-slots/${cls.request_id}/${slotType}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) alert(data.message || "Failed to fetch available slots.");
      setAvailableSlots(res.ok && Array.isArray(data.availableSlots) ? data.availableSlots : []);
    } catch (err) {
      console.error("Error fetching slots:", err);
      setAvailableSlots([]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSlot) return alert("Please select a time slot.");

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
          NewClassDate: selectedSlot.classDate,
        }),
      });

      // Backend sometimes returns plain text instead of JSON; keep the real message.
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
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
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Your Classes</h2>
          <p className="tdc-subtitle">Your booked classes — re-schedule or pre-schedule any of them</p>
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
          <p>Loading your schedule...</p>
        </div>
      ) : classes.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th className="tdc-col-left">Tutor</th>
                <th>Course</th>
                <th>Class Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls.request_id}>
                  <td className="tdc-nowrap">
                    <div className="tdc-strong">{prettyDate(cls.class_date)}</div>
                    <div className="tas2-muted">{weekday(cls.class_date)}</div>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {cls.time || "N/A"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(cls.tutor_name)}</div>
                      <span className="tdc-name">{cls.tutor_name}</span>
                    </div>
                  </td>
                  <td className="tdc-strong">{cls.course_name}</td>
                  <td><span className="tdc-type">{cls.request_type || "Normal"}</span></td>
                  <td>
                    {cls.status && <span className={getStatusClass(cls.status)}>{cls.status}</span>}
                    {cls.leave_status && <div className="tas2-muted">Leave: {cls.leave_status}</div>}
                  </td>
                  <td className="tdc-nowrap">
                    <div className="tdc-actions">
                      <button className="tdc-btn tdc-btn-outline" onClick={() => openModal(cls, "reschedule")}>
                        <IoRepeat /> Re-Schedule
                      </button>
                      <button className="tdc-btn tdc-btn-outline" onClick={() => openModal(cls, "preschedule")}>
                        <IoPlaySkipBack /> Pre-Schedule
                      </button>
                      {(cls.status || "").toLowerCase() === "accepted" && !cls.study_group_id &&
                        String(cls.class_date || "").slice(0, 10) >= new Date().toLocaleDateString("en-CA") && (
                        <CancelClassButton requestId={cls.request_id} onSent={() => setCancelSent((n) => n + 1)} />
                      )}
                      {canAskLeave(cls) && (
                        <button className="tdc-btn tdc-btn-outline" onClick={() => { setLeaveClass(cls); setReason(""); }}>
                          Ask leave
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>No classes found.</p>
        </div>
      )}

      <CancellationList role="student" refresh={cancelSent} />

      {/* [TASK-16: Leave request] */}
      {leaveClass && (
        <div className="td-modal-overlay" onClick={() => !sendingLeave && setLeaveClass(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Ask leave</h3>
            <p className="td-modal-subtitle">
              {leaveClass.course_name} — {prettyDate(leaveClass.class_date)} at {leaveClass.time}
            </p>
            <label className="td-modal-label">Reason</label>
            <input className="td-modal-input" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={sendingLeave} onClick={() => setLeaveClass(null)}>Cancel</button>
              <button className="td-save-btn" disabled={sendingLeave || !reason.trim()} onClick={sendLeave}>
                {sendingLeave ? "Sending..." : "Send"}
              </button>
            </div>
          </div>
        </div>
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
                    {slot.day} — {String(slot.classDate || "").slice(0, 10)} — {slot.time}
                  </div>
                ))}
              </div>
            ) : (
              <p className="scl-no-slots">No available slots found for this tutor.</p>
            )}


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