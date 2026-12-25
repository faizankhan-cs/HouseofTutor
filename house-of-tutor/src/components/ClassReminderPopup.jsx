// [FRIEND-B2] popup for a class starting within 15 minutes
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

// remembers what was already closed, also after moving to another page
const closed = new Map();

function ClassReminderPopup() {
  const [reminder, setReminder] = useState(null);

  const check = useCallback(() => {
    api.get("/Reminder/pending")
      .then((res) => {
        // the server raises sentCount every 2 minutes, which brings a closed popup back
        setReminder(res.data.reminders.find((r) => r.sentCount > (closed.get(r.requestId) || 0)) || null);
      })
      .catch((error) => console.error("Reminder error:", error));
  }, []);

  useEffect(() => {
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [check]);

  if (!reminder) return null;

  const later = () => {
    closed.set(reminder.requestId, reminder.sentCount);
    setReminder(null);
  };

  const accept = async () => {
    try {
      await api.post("/Reminder/accept", { requestId: reminder.requestId });
      later();
    } catch (error) {
      alert(errorText(error, "Failed to accept the reminder."));
    }
  };

  const minutes = reminder.minutesUntilClass;

  return (
    <div className="td-modal-overlay">
      <div className="td-modal-box">
        <h3 className="td-modal-title">Class starting {minutes > 0 ? `in ${minutes} min` : "now"}</h3>
        <p className="td-modal-subtitle">
          {reminder.courseTitle} · {reminder.time}
          <br />
          Tutor: {reminder.tutorName} · Student: {reminder.studentName}
        </p>
        <div className="td-modal-actions">
          <button className="td-cancel-btn" onClick={later}>Later</button>
          <button className="td-save-btn" onClick={accept}>Accept</button>
        </div>
      </div>
    </div>
  );
}

export default ClassReminderPopup;
