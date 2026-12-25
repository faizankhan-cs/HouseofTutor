// [TASK-13: Make-up class] NEW COMPONENT
// Booking window: tick the left topics, pick a free slot, Book.
// Backend: GET  /api/Tutor/makeup-slots   (free common slots of the next 30 days)
//          POST /api/Tutor/create-makeup
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_TUTOR } from "../assets/config";
import TopicField from "./TopicField";

function MakeUpModal({ item, onClose, onSaved }) {
  const topics = item.leftTopics.map((t) => t.topic);
  const [picked, setPicked] = useState(topics); // all left topics pre-ticked
  const [slots, setSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // [MARYAM-M2] group: invite only members who still lack one of the ticked topics
  const eligible = item.studyGroupId
    ? (item.students || []).filter((s) => s.topics.some((t) => picked.includes(t)))
    : [];
  const [skipped, setSkipped] = useState([]); // unticked by the tutor
  const invited = eligible.filter((s) => !skipped.includes(s.studentId)).map((s) => s.studentId);
  const invitedKey = invited.join(",");

  const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  const target = item.studyGroupId
    ? { studyGroupId: item.studyGroupId }
    : { studentId: item.studentId, courseId: item.courseId };

  useEffect(() => {
    const load = async () => {
      setSlotIndex("");
      try {
        const res = await axios.get(`${API_TUTOR}/makeup-slots`, { ...authHeader(), params: { ...target, studentIds: invitedKey } });
        setSlots(res.data.slots || []);
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load free slots.");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invitedKey]);

  const book = async () => {
    try {
      setSaving(true);
      const slot = slots[Number(slotIndex)];
      const res = await axios.post(
        `${API_TUTOR}/create-makeup`,
        { ...target, classDate: slot.date, time: slot.time, ...(item.studyGroupId
          ? { studentIds: invited, topics: picked.filter((t) => eligible.some((s) => invited.includes(s.studentId) && s.topics.includes(t))) }
          : { topics: picked }) },
        authHeader()
      );
      alert(res.data?.message || "Make-up class booked.");
      onSaved();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to book the make-up class.");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="td-modal-overlay" onClick={() => !saving && onClose()}>
      <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="td-modal-title">Arrange make-up class</h3>
        <p className="td-modal-subtitle">{item.name} · {item.courseTitle}</p>

        <TopicField topics={topics} picked={picked} setPicked={setPicked} />

        {item.studyGroupId && (
          <>
            <label className="td-modal-label">Students to invite</label>
            {eligible.map((s) => (
              <label key={s.studentId} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  checked={!skipped.includes(s.studentId)}
                  onChange={() => setSkipped(skipped.includes(s.studentId) ? skipped.filter((id) => id !== s.studentId) : [...skipped, s.studentId])}
                />{" "}
                {s.name}
              </label>
            ))}
          </>
        )}

        <label className="td-modal-label">Free slot</label>
        {loading ? (
          <p className="loader">Loading slots...</p>
        ) : slots.length === 0 ? (
          <p className="tas2-muted">
            No free common slot in the next 30 days. The tutor and student schedules must share a day and time.
          </p>
        ) : (
          <select className="td-modal-input" value={slotIndex} onChange={(e) => setSlotIndex(e.target.value)}>
            <option value="">Select date and time</option>
            {slots.map((s, i) => (
              <option key={`${s.date}-${s.time}`} value={i}>
                {s.day}, {formatDate(s.date)} · {s.time}
              </option>
            ))}
          </select>
        )}

        <div className="td-modal-actions">
          <button className="td-cancel-btn" disabled={saving} onClick={onClose}>Cancel</button>
          <button className="td-save-btn" disabled={saving || picked.length === 0 || slotIndex === "" || (item.studyGroupId && invited.length === 0)} onClick={book}>
            {saving ? "Booking..." : "Book"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MakeUpModal;
