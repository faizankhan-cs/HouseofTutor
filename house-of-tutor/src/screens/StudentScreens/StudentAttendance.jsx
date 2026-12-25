// [TASK-12: Attendance view] NEW SCREEN - student: own attendance % and topics
// Backend: GET /api/Student/my-attendance
import React, { useEffect, useState } from "react";
import axios from "axios";
import StudentLayout from "../../components/StudentLayout";
import AttendanceView from "../../components/AttendanceView";
import { API_STUDENT } from "../../assets/config";
import api, { errorText } from "../../components/friendApi"; // [MESAM]

function StudentAttendance({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reload, setReload] = useState(0); // [MESAM]

  const verify = async (r, accept) => {
    const reason = accept ? null : window.prompt("Why do you reject this attendance? (at least 5 characters)");
    if (!accept && reason === null) return;
    try {
      const res = await api.put("/Student/verify-attendance", { kind: r.kind, id: r.attendanceId, accept, reason });
      alert(res.data.message);
      setReload((n) => n + 1);
    } catch (error) {
      alert(errorText(error, "Could not save your answer."));
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(reload === 0);
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_STUDENT}/my-attendance`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (error) {
        console.error("Attendance load error:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [reload]);

  return (
    <StudentLayout currentScreen="studentattendance" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">My Attendance</h2>
          <p className="tdc-subtitle">Your attendance percentage and the topics taught in each class</p>
        </div>
      </div>
      <AttendanceView data={data} loading={loading} onVerify={verify} />
    </StudentLayout>
  );
}

export default StudentAttendance;