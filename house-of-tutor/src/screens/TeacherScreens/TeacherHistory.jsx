import React, { useEffect, useState } from "react";
import axios from "axios";
import { IoTimeOutline, IoCalendarOutline, IoCheckmarkDoneCircle } from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import ClassReportModal from "../../components/ClassReportModal"; // [MESAM]

function TeacherHistory({ onNavigate }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // [MESAM] class whose attendance is being corrected

  useEffect(() => {
    fetchClassHistory();
  }, []);

  const fetchClassHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/tutor-class-history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = response.data;
      setHistory(result.success ? (result.data || []) : []);
    } catch (error) {
      console.error("History fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("cancel")) return "tas2-grade tas2-grade-d";
    if (s.includes("pending")) return "tas2-grade tas2-grade-c";
    return "tas2-grade tas2-grade-a";
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <TeacherLayout currentScreen="teacherhistory" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Class History</h2>
          <p className="tdc-subtitle">All the classes you have completed</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {history.length} {history.length === 1 ? "class" : "classes"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>Loading history...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="tdc-empty">
          <IoCheckmarkDoneCircle />
          <p>No completed classes yet.</p>
        </div>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th className="tdc-col-left">Student</th>
                <th>Subject</th>
                <th>Class Type</th>
                <th>Status</th>
                <th className="tdc-col-left">Topic</th>{/* [TASK-12: Attendance view] */}
                <th>Attendance</th>
                <th>Verification</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.request_id}>
                  <td className="tdc-nowrap">
                    <div className="tdc-strong">{formatDate(item.class_date)}</div>
                    <div className="tas2-muted">{item.day}</div>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {item.time || "No Time Set"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(item.student_name)}</div>
                      <span className="tdc-name">{item.student_name}</span>
                    </div>
                  </td>
                  <td className="tdc-strong">{item.course_name || "N/A"}</td>
                  <td><span className="tdc-type">{item.request_type || "N/A"}</span></td>
                  <td>
                    {item.status && <span className={getStatusClass(item.status)}>{item.status}</span>}
                  </td>
                  {/* [TASK-12: Attendance view] topic + Present/Absent saved when the class was held */}
                  <td className="tdc-col-left">{item.topic_covered || "-"}</td>
                  <td>
                    {item.is_present === null || item.is_present === undefined ? (
                      "-"
                    ) : (
                      <span className={item.is_present ? "att-present" : "att-absent"}>
                        {item.attendance_status || (item.is_present ? "Present" : "Absent")}
                      </span>
                    )}
                    {item.attendance_remarks && <div className="tas2-muted">{item.attendance_remarks}</div>}
                  </td>
                  {/* [MESAM] */}
                  <td>
                    {item.is_present === null || item.is_present === undefined ? (
                      item.status === "Complete"
                        ? <button className="tdc-btn tdc-btn-outline" onClick={() => setEditing(item.request_id)}>Mark</button>
                        : "-"
                    ) : (
                      <>
                        <span className={item.verification_status === "Rejected" ? "att-absent" : "tas2-muted"}>{item.verification_status || "Pending"}</span>
                        {item.rejection_reason && <div className="tas2-muted">{item.rejection_reason}</div>}
                        <div><button className="tdc-btn tdc-btn-outline" onClick={() => setEditing(item.request_id)}>Edit</button></div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <ClassReportModal requestId={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); fetchClassHistory(); }} />
      )}
    </TeacherLayout>
  );
}

export default TeacherHistory;
