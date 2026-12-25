import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { IoCalendarOutline } from "react-icons/io5";
import ChildLayout from "../../components/ChildLayout";
import { API_PARENT } from "../../assets/config";
import ChildMakeUps from "../../components/ChildMakeUps"; // [MARYAM-M1]

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = [
  "8:00-9:00 am", "9:00-10:00 am", "10:00-11:00 am", "11:00-12:00 am",
  "12:00-1:00 pm", "1:00-2:00 pm", "2:00-3:00 pm", "3:00-4:00 pm",
  "4:00-5:00 pm", "5:00-6:00 pm", "6:00-7:00 pm", "7:00-8:00 pm",
  "8:00-9:00 pm", "9:00-10:00 pm",
];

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

  const selected = new Set(schedule.map((item) => `${item.day}-${item.time}`));
  // eslint-disable-next-line no-unused-vars -- used by the hidden Full/Specific Time badge
  const specific = schedule.find((x) => (x.type || "").toLowerCase() === "specific time");

  // eslint-disable-next-line no-unused-vars -- used by the hidden Full/Specific Time badge
  const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <ChildLayout studentId={studentId} currentScreen="childschedule" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Weekly Schedule</h2>
          <p className="tdc-subtitle">The time slots your child is available to learn</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {schedule.length} {schedule.length === 1 ? "slot" : "slots"} per week
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>Loading schedule...</p>
        </div>
      ) : schedule.length > 0 ? (
        <section className="tsp-card">
          <div className="pcd-avail-head">
            <div className="td-legend pcs-legend">
              <span className="td-legend-item">
                <span className="td-legend-dot td-legend-green"></span> Available
              </span>
            </div>
            {/* Full Time / Specific Time badge hidden for now
            <span className={`tas2-grade ${specific ? "tas2-grade-c" : "tas2-grade-a"}`}>
              {specific
                ? `Specific Time${specific.startDate ? ` · ${formatDate(specific.startDate)} – ${formatDate(specific.endDate)}` : ""}`
                : "Full Time"}
            </span>
            */}
          </div>

          <div className="td-table-wrapper">
            <table className="td-table pcd-readonly">
              <thead>
                <tr>
                  <th className="td-th-time">Time</th>
                  {days.map((day) => (
                    <th className="td-th" key={day}>{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((time) => (
                  <tr key={time}>
                    <td className="td-time">{time}</td>
                    {days.map((day) => {
                      const on = selected.has(`${day}-${time}`);
                      return (
                        <td key={day} className={on ? "td-cell td-green" : "td-cell td-empty"}>
                          {on && "✔"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>No schedule entries found for this student.</p>
        </div>
      )}
      <ChildMakeUps studentId={studentId} /> {/* [MARYAM-M1] */}
    </ChildLayout>
  );
}

export default ParentChildSchedule;
