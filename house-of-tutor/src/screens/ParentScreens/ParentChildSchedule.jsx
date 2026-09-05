import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildSchedule({ onNavigate }) {
  const { studentId } = useParams();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedule();
  }, [studentId]);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-schedule/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchedule(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch schedule error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentchildschedule" onNavigate={onNavigate}>
      <h2 className="scl-title">Weekly Schedule</h2>

      {loading ? (
        <p className="loader">Loading schedule...</p>
      ) : schedule.length > 0 ? (
        schedule.map((item) => (
          <div className="ttc-card" key={item.scheduleId}>
            <p className="ttc-time">{item.day || "Day not specified"} {item.type && `(${item.type})`}</p>
            <p className="ttc-detail">Time: {item.time || "Time not specified"}</p>
            {(item.startDate || item.endDate) && (
              <p className="ttc-detail">
                {item.startDate ? `Start: ${item.startDate}` : ""} {item.endDate ? `— End: ${item.endDate}` : ""}
              </p>
            )}
          </div>
        ))
      ) : (
        <p className="no-data">No schedule entries found for this student.</p>
      )}
    </ParentLayout>
  );
}

export default ParentChildSchedule;
