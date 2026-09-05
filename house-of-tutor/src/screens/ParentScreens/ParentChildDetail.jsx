import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = [
  "8:00-9:00 am", "9:00-10:00 am", "10:00-11:00 am", "11:00-12:00 pm",
  "12:00-1:00 pm", "1:00-2:00 pm", "2:00-3:00 pm", "3:00-4:00 pm",
  "4:00-5:00 pm", "5:00-6:00 pm", "6:00-7:00 pm", "7:00-8:00 pm",
  "8:00-9:00 pm", "9:00-10:00 pm",
];

function ParentChildDetail({ onNavigate }) {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [schedule, setSchedule] = useState({});
  const [teachMode, setTeachMode] = useState("full");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChild();
    fetchChildSchedule();
  }, [studentId]);

  const loadChild = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-profile/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChild(response.data);
    } catch (error) {
      console.error("Load child error:", error);
    }
  };

  const fetchChildSchedule = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-schedule/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data;
      if (Array.isArray(data)) {
        const loadedSchedule = {};
        data.forEach((item) => {
          loadedSchedule[`${item.day}-${item.time}`] = true;
        });
        setSchedule(loadedSchedule);
        const hasSpecificTime = data.some((x) => x.type?.toLowerCase() === "specific time");
        setTeachMode(hasSpecificTime ? "specific" : "full");
      }
    } catch (error) {
      console.error("Fetch child schedule error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentchilddetail" onNavigate={onNavigate}>
      {loading ? (
        <p className="loader">Loading schedule...</p>
      ) : (
        <>
          <div className="tpr-wrapper">
            <div className="tpr-field">
              <label className="tpr-label">Full Name:</label>
              <div className="tpr-input-box"><p className="tpr-value">{child?.fullName || "N/A"}</p></div>
            </div>
            <div className="tpr-field">
              <label className="tpr-label">Email:</label>
              <div className="tpr-input-box"><p className="tpr-value">{child?.email || "N/A"}</p></div>
            </div>
            <div className="tpr-field">
              <label className="tpr-label">Teach Mode:</label>
              <div className="tpr-input-box"><p className="tpr-value">{teachMode === "specific" ? "Specific Time" : "Full Time"}</p></div>
            </div>
          </div>

          <div className="admin-subject-header">
            <button className="scl-action-btn" onClick={() => navigate(`/parent-child-courses/${studentId}`)}>Courses</button>
            {" "}
            <button className="scl-action-btn" onClick={() => navigate(`/parent-child-profile/${studentId}`)}>Profile</button>
            {" "}
            <button className="scl-action-btn" onClick={() => navigate(`/parent-child-tutors/${studentId}`)}>Tutors</button>
            {" "}
            <button className="scl-action-btn" onClick={() => navigate(`/parent-child-schedule/${studentId}`)}>Full Schedule</button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr>
                  <th style={{ padding: "4px", fontSize: "11px" }}></th>
                  {days.map((day) => (
                    <th key={day} style={{ padding: "4px", fontSize: "11px" }}>{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((time) => (
                  <tr key={time}>
                    <td style={{ padding: "4px", fontSize: "10px", whiteSpace: "nowrap" }}>{time}</td>
                    {days.map((day) => {
                      const selected = schedule[`${day}-${time}`];
                      return (
                        <td key={day} style={{ padding: "2px", textAlign: "center" }}>
                          <div style={{
                            width: "18px", height: "18px", margin: "0 auto",
                            borderRadius: "4px",
                            backgroundColor: selected ? "#00897b" : "#eee",
                          }} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </ParentLayout>
  );
}

export default ParentChildDetail;
