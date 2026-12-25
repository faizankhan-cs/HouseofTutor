// [TASK-12: Attendance view] NEW SCREEN - parent: attendance % and topics of one child
// Backend: GET /api/Parent/child-attendance/{studentId}
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import ChildLayout from "../../components/ChildLayout";
import AttendanceView from "../../components/AttendanceView";
import { API_PARENT } from "../../assets/config";

function ParentChildAttendance({ onNavigate }) {
  const { studentId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_PARENT}/child-attendance/${studentId}`, {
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
  }, [studentId]);

  return (
    <ChildLayout studentId={studentId} currentScreen="childattendance" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Attendance</h2>
          <p className="tdc-subtitle">Your child's attendance percentage and the topics taught in each class</p>
        </div>
      </div>
      <AttendanceView data={data} loading={loading} />
    </ChildLayout>
  );
}

export default ParentChildAttendance;