import React, { useState, useEffect } from "react";
import axios from "axios";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const timeSlots = [
  "8:00-9:00 am", "9:00-10:00 am", "10:00-11:00 am", "11:00-12:00 am",
  "12:00-1:00 pm", "1:00-2:00 pm", "2:00-3:00 pm", "3:00-4:00 pm",
  "4:00-5:00 pm", "5:00-6:00 pm", "6:00-7:00 pm", "7:00-8:00 pm",
  "8:00-9:00 pm", "9:00-10:00 pm"
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const emptySchedule = () =>
  Array(timeSlots.length).fill(null).map(() => Array(days.length).fill(""));

const formatDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const month = d.toLocaleDateString("en-US", { month: "short" });
  return `${weekday} ${month} ${d.getDate()} ${d.getFullYear()}`;
};

function TeacherDashboard({ onNavigate }) {
  const [mode, setMode] = useState("full"); // "specific" | "full" — specific-time toggle is hidden for now
  const [schedule, setSchedule] = useState(emptySchedule());
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("Teacher");

  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [showDateModal, setShowDateModal] = useState(false);
  const [pendingCell, setPendingCell] = useState(null);
  const [tempStartDate, setTempStartDate] = useState("");
  const [tempEndDate, setTempEndDate] = useState("");

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData) setUserName(userData.fullName);
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    setFetching(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_TUTOR}/get-schedule`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const grid = emptySchedule();
      res.data.forEach((slot) => {
        const ri = timeSlots.indexOf(slot.time);
        const ci = days.indexOf(slot.day);
        if (ri !== -1 && ci !== -1) {
          grid[ri][ci] = slot.slot_status; // "green" | "red" | "yellow"
        }
      });
      setSchedule(grid);
    } catch (error) {
      console.error("Error fetching schedule:", error);
    } finally {
      setFetching(false);
    }
  };

  function getCellStyle(value) {
    if (value === "green") return "td-cell td-green";
    if (value === "red") return "td-cell td-red";
    if (value === "yellow") return "td-cell td-yellow";
    return "td-cell td-empty";
  }

  const setCell = (row, col, value) => {
    setSchedule((prev) =>
      prev.map((r, ri) => r.map((c, ci) => (ri === row && ci === col ? value : c)))
    );
  };

  // Red (booked) and yellow (pre/reschedule) are real bookings — locked.
  const handleCellClick = (row, col) => {
    const current = schedule[row][col];
    if (current === "red" || current === "yellow") return;

    if (mode === "full") {
      setCell(row, col, current === "green" ? "" : "green");
      return;
    }

    // specific mode
    const isSelected = current === "green";
    const hasDateRange = dateRange.startDate && dateRange.endDate;

    if (!isSelected && !hasDateRange) {
      setPendingCell({ row, col });
      setTempStartDate("");
      setTempEndDate("");
      setShowDateModal(true);
      return;
    }

    setCell(row, col, isSelected ? "" : "green");
  };

  const openEditDatesModal = () => {
    setTempStartDate(dateRange.startDate);
    setTempEndDate(dateRange.endDate);
    setPendingCell(null);
    setShowDateModal(true);
  };

  const handleConfirmDates = () => {
    if (!tempStartDate || !tempEndDate) {
      alert("Please select both a start and an end date.");
      return;
    }
    if (new Date(tempEndDate) < new Date(tempStartDate)) {
      alert("End date cannot be before the start date.");
      return;
    }

    setDateRange({ startDate: tempStartDate, endDate: tempEndDate });
    setShowDateModal(false);

    if (pendingCell) {
      setCell(pendingCell.row, pendingCell.col, "green");
      setPendingCell(null);
    }
  };

  const handleCancelDateModal = () => {
    setShowDateModal(false);
    setPendingCell(null);
  };

  const handleSaveSchedule = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Session expired. Please login again.");
      return;
    }

    const selectedSlots = [];
    schedule.forEach((row, ri) => {
      row.forEach((cell, ci) => {
        if (cell === "green" || cell === "red" || cell === "yellow") {
          selectedSlots.push({ day: days[ci], time: timeSlots[ri] });
        }
      });
    });

    if (selectedSlots.length === 0) {
      alert("Please select at least one time slot.");
      return;
    }

    if (mode === "specific" && (!dateRange.startDate || !dateRange.endDate)) {
      alert("Please set a start and end date.");
      return;
    }

  
    setLoading(true);
    try {
      const response = await axios.post(
        `${API_TUTOR}/save-schedule`,
        {
          TeachType: mode,
          StartDate: mode === "specific" ? dateRange.startDate : null,
          EndDate: mode === "specific" ? dateRange.endDate : null,
          Slots: selectedSlots,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(response.data?.message || "Saved successfully.");
      fetchSchedule();
    } catch (error) {
      console.error("Error saving schedule:", error);
      alert(error.response?.data?.message || "Failed to save schedule");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (await confirmDialog("Are you sure you want to reset the selection?")) {
      fetchSchedule();
    }
  };

  return (
    <TeacherLayout currentScreen="tutor-dashboard" onNavigate={onNavigate}>
      <p className="admin-welcome">Welcome : {userName}</p>

      <h2 className="td-heading">Select Your Availability</h2>

      {/* Specific time / Full time toggle hidden for now
      <div className="td-toggle-group">
        <button
          className={`td-toggle-btn ${mode === "specific" ? "td-toggle-active" : ""}`}
          onClick={() => setMode("specific")}
        >
          Teach for specific time
        </button>
        <button
          className={`td-toggle-btn ${mode === "full" ? "td-toggle-active" : ""}`}
          onClick={() => setMode("full")}
        >
          Teach Full Time
        </button>
      </div>

      {mode === "specific" && dateRange.startDate && dateRange.endDate && (
        <div className="td-date-range-info">
          <p>
            Schedule duration: <strong>{formatDate(dateRange.startDate)}</strong> to{" "}
            <strong>{formatDate(dateRange.endDate)}</strong>{" "}
            <button type="button" className="td-edit-dates-btn" onClick={openEditDatesModal}>
              Change
            </button>
          </p>
        </div>
      )}
      */}
      <div className="td-legend">
        <span className="td-legend-item">
          <span className="td-legend-dot td-legend-green"></span> Available
        </span>
        <span className="td-legend-item">
          <span className="td-legend-dot td-legend-red"></span> Booked
        </span>
        <span className="td-legend-item">
          <span className="td-legend-dot td-legend-yellow"></span> Pre / Reschedule
        </span>
      </div>

      {fetching ? (
        <p style={{ textAlign: "center" }}>Loading your schedule...</p>
      ) : (
       <div className="td-table-wrapper">
          <table className="td-table">
            <thead>
              <tr>
                <th className="td-th-time">Time</th>
                {days.map((d, i) => (
                  <th className="td-th" key={i}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot, ri) => (
                <tr key={ri}>
                  <td className="td-time">{slot}</td>
                  {days.map((_, ci) => (
                    <td
                      key={ci}
                      className={getCellStyle(schedule[ri][ci])}
                      onClick={() => handleCellClick(ri, ci)}
                    >
                      {schedule[ri][ci] && "✔"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="td-buttons">
        <button className="td-save-btn" onClick={handleSaveSchedule} disabled={loading}>
          {loading ? "Saving..." : "Save Schedule"}
        </button>
        <button className="td-cancel-btn" onClick={handleCancel}>Cancel</button>
      </div>

      {showDateModal && (
        <div className="td-modal-overlay" onClick={handleCancelDateModal}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Set Schedule Duration</h3>
            <p className="td-modal-subtitle">
              Choose the date range for your specific-time teaching slots.
            </p>

            <label className="td-modal-label">Start Date</label>
            <input
              type="date"
              className="td-modal-input"
              value={tempStartDate}
              onChange={(e) => setTempStartDate(e.target.value)}
            />

            <label className="td-modal-label">End Date</label>
            <input
              type="date"
              className="td-modal-input"
              min={tempStartDate || undefined}
              value={tempEndDate}
              onChange={(e) => setTempEndDate(e.target.value)}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={handleConfirmDates}>
                Confirm
              </button>
              <button className="td-cancel-btn" onClick={handleCancelDateModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

export default TeacherDashboard;