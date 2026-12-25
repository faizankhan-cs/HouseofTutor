// [TASK-11: Class attendance] NEW COMPONENT
// Window that opens when the tutor presses "Complete" on a class:
//   Topic text box + Present/Absent for every student + Save.
// Backend: GET  /api/Tutor/class-report/{requestId}   (loads the class and its students)
//          POST /api/Tutor/save-class-report          (saves topic + attendance and completes the class)
// [MESAM] Visiting and non-visiting tutors both mark attendance here.
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_TUTOR } from "../assets/config";
import AttendanceToggle, { toMark } from "./AttendanceToggle"; // [MARYAM-M3]
import TopicField, { pickedFromSaved } from "./TopicField"; // [TASK-11: Course topics]

function ClassReportModal({ requestId, onClose, onSaved }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [report, setReport] = useState(null);
  const [topic, setTopic] = useState("");
  const [picked, setPicked] = useState([]); // [TASK-11: Course topics] topics ticked from the admin list
  const [marks, setMarks] = useState({}); // { [studentRequestId]: true (Present) | false (Absent) }
  const [remarks, setRemarks] = useState({}); // [MESAM]

  const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

  // Load the class + students when the window opens
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API_TUTOR}/class-report/${requestId}`, authHeader());
        setReport(res.data);
        setTopic(res.data.topicCovered || "");
        setPicked(pickedFromSaved(res.data.topics, res.data.topicCovered));
        const saved = {};
        (res.data.students || []).forEach((s) => {
          if (s.isPresent !== null && s.isPresent !== undefined) saved[s.requestId] = s.status || s.isPresent;
          else if (s.onLeave) saved[s.requestId] = false; // [TASK-16] approved leave starts as Absent
        });
        setMarks(saved);
        setRemarks(Object.fromEntries((res.data.students || []).map((s) => [s.requestId, s.remarks || ""]))); // [MESAM]
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load the class.");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  const students = report?.students || [];
  const allMarked = students.length > 0 && students.every((s) => marks[s.requestId] !== undefined);
  const hasTopics = (report?.topics || []).length > 0;
  const topicOk = hasTopics ? picked.length > 0 : topic.trim().length > 0; // [TASK-11: Course topics]
  const canSave = topicOk && allMarked && !saving;

  // Save = topic + A/P for each student, then the class is completed
  const save = async () => {
    try {
      setSaving(true);
      const body = {
        requestId,
        topic: topic.trim(),
        topics: picked, // [TASK-11: Course topics]
        attendance: students.map((s) => ({ requestId: s.requestId, ...toMark(marks[s.requestId]), remarks: remarks[s.requestId] || "" })),
      };
      const res = await axios.post(`${API_TUTOR}/save-class-report`, body, authHeader());
      alert(res.data?.message || "Class report saved.");
      onSaved();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save the class report.");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");

  return (
    <div className="td-modal-overlay" onClick={() => !saving && onClose()}>
      <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
        {loading ? (
          <p className="loader">Loading class...</p>
        ) : !report ? null : (
          <>
            <h3 className="td-modal-title">Class held</h3>
            <p className="td-modal-subtitle">
              {report.courseTitle} · {formatDate(report.classDate)} · {report.day} {report.time}
            </p>

            <TopicField topics={report.topics} picked={picked} setPicked={setPicked} text={topic} setText={setTopic} covered={report.covered} />

            <label className="td-modal-label">Attendance</label>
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
                    <tr key={s.requestId}>
                      <td className="tdc-col-left tdc-strong">
                        {s.studentName} {s.onLeave && <span className="tdc-type">On leave</span>}
                        {s.verification === "Rejected" && <div className="att-absent">Rejected: {s.rejectionReason}</div>}
                        {s.verification === "Accepted" && <div className="tas2-muted">Accepted by student</div>}
                      </td>
                      <td className="tdc-nowrap">
                        <AttendanceToggle value={marks[s.requestId]} onChange={(v) => setMarks({ ...marks, [s.requestId]: v })} />
                      </td>
                      <td>
                        <input className="td-modal-input" style={{ margin: 0 }} maxLength={300} value={remarks[s.requestId] || ""} onChange={(e) => setRemarks({ ...remarks, [s.requestId]: e.target.value })} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={saving} onClick={onClose}>Cancel</button>
              <button className="td-save-btn" disabled={!canSave} onClick={save}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ClassReportModal;
