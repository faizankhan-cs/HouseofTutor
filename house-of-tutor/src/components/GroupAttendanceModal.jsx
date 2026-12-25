// [TASK-11: Group attendance] NEW COMPONENT
// Window for ONE class of a study group (date + time come from the clicked row of the class list):
// enter the Topic and mark Present/Absent for every member, then Save.
// Backend: GET  /api/Tutor/group-attendance?studyGroupId=&date=&time=   (members + anything already saved)
//          POST /api/Tutor/save-group-attendance                        (saves topic + P/A for all members)
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { API_TUTOR } from "../assets/config";
import AttendanceToggle, { toMark } from "./AttendanceToggle"; // [MARYAM-M3]
import TopicField, { pickedFromSaved } from "./TopicField"; // [TASK-11: Course topics]

const formatLong = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });

function GroupAttendanceModal({ group, date, time, onClose, onSaved }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState([]);
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState([]); // [TASK-11: Course topics] admin topic list of the course
  const [picked, setPicked] = useState([]); // topics ticked by the tutor
  const [marks, setMarks] = useState({}); // { [studentId]: true (Present) | false (Absent) }
  const [remarks, setRemarks] = useState({}); // [MESAM]
  const [covered, setCovered] = useState([]);
  const failed = useRef(false);           // stop after one failed load (no endless retries)

  const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

  useEffect(() => {
    if (failed.current) return;
    const load = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${API_TUTOR}/group-attendance?studyGroupId=${group.studyGroupId}&date=${date}&time=${encodeURIComponent(time)}`,
          authHeader()
        );
        setStudents(res.data.students || []);
        setTopic(res.data.topic || "");
        setTopics(res.data.topics || []);
        setPicked(pickedFromSaved(res.data.topics, res.data.topic));
        const saved = {};
        (res.data.students || []).forEach((s) => {
          if (s.isPresent !== null && s.isPresent !== undefined) saved[s.studentId] = s.status || s.isPresent;
        });
        setMarks(saved);
        setRemarks(Object.fromEntries((res.data.students || []).map((s) => [s.studentId, s.remarks || ""]))); // [MESAM]
        setCovered(res.data.covered || []);
      } catch (error) {
        failed.current = true;
        alert(error.response?.data?.message || "Unable to load the class.");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group.studyGroupId, date, time]);

  const allMarked = students.length > 0 && students.every((s) => marks[s.studentId] !== undefined);
  const topicOk = topics.length > 0 ? picked.length > 0 : topic.trim().length > 0; // [TASK-11: Course topics]
  const canSave = !loading && topicOk && allMarked && !saving;

  const save = async () => {
    try {
      setSaving(true);
      const body = {
        studyGroupId: group.studyGroupId,
        classDate: date,
        classTime: time,
        topic: topic.trim(),
        topics: picked, // [TASK-11: Course topics]
        attendance: students.map((s) => ({ studentId: s.studentId, ...toMark(marks[s.studentId]), remarks: remarks[s.studentId] || "" })),
      };
      const res = await axios.post(`${API_TUTOR}/save-group-attendance`, body, authHeader());
      alert(res.data?.message || "Group attendance saved.");
      onSaved();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save group attendance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="td-modal-overlay" onClick={() => !saving && onClose()}>
      <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="td-modal-title">{group.groupName}</h3>
        <p className="td-modal-subtitle">
          {group.courseTitle} · {formatLong(date)} · {time}
        </p>

        {!loading && <TopicField topics={topics} picked={picked} setPicked={setPicked} text={topic} setText={setTopic} covered={covered} />}

        <label className="td-modal-label">Attendance</label>
        {loading ? (
          <p className="loader">Loading members...</p>
        ) : (
          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Present / Absent / Late / Excused</th>
                  <th className="tdc-col-left">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.studentId}>
                    <td className="tdc-col-left tdc-strong">
                      {s.studentName}
                      {s.verification === "Rejected" && <div className="att-absent">Rejected: {s.rejectionReason}</div>}
                      {s.verification === "Accepted" && <div className="tas2-muted">Accepted by student</div>}
                    </td>
                    <td className="tdc-nowrap">
                      <AttendanceToggle value={marks[s.studentId]} onChange={(v) => setMarks({ ...marks, [s.studentId]: v })} />
                    </td>
                    <td>
                      <input className="td-modal-input" style={{ margin: 0 }} maxLength={300} value={remarks[s.studentId] || ""} onChange={(e) => setRemarks({ ...remarks, [s.studentId]: e.target.value })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="td-modal-actions">
          <button className="td-cancel-btn" disabled={saving} onClick={onClose}>Cancel</button>
          <button className="td-save-btn" disabled={!canSave} onClick={save}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GroupAttendanceModal;