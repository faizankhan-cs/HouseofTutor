import React, { useState, useEffect } from "react";
import axios from "axios";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

const timeSlots = [
  "8:00-9:00 am", "9:00-10:00 am", "10:00-11:00 am", "11:00-12:00 am",
  "12:00-1:00 pm", "1:00-2:00 pm", "2:00-3:00 pm", "3:00-4:00 pm",
  "4:00-5:00 pm", "5:00-6:00 pm", "6:00-7:00 pm", "7:00-8:00 pm",
  "8:00-9:00 pm", "9:00-10:00 pm"
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const createEmptyGrid = () =>
  Array(timeSlots.length).fill(null).map(() => Array(days.length).fill(null));

const formatDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const month = d.toLocaleDateString("en-US", { month: "short" });
  return `${weekday} ${month} ${d.getDate()} ${d.getFullYear()}`;
};

function StudentDashboard({ onNavigate }) {
  const [mode, setMode] = useState("full");

  // Each cell: null | "full" | "specific" | "both"
  const [grid, setGrid] = useState(createEmptyGrid());
  const [savedGrid, setSavedGrid] = useState(createEmptyGrid());

  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [showDateModal, setShowDateModal] = useState(false);
  const [pendingCell, setPendingCell] = useState(null);
  const [tempStartDate, setTempStartDate] = useState("");
  const [tempEndDate, setTempEndDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [userName, setUserName] = useState("Faizan Shahid");

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData) setUserName(userData.fullName);
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    setFetching(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/get-student-schedules`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newGrid = createEmptyGrid();
      let loadedStart = "";
      let loadedEnd = "";

      res.data.forEach((slot) => {
        const ri = timeSlots.indexOf(slot.time);
        const ci = days.indexOf(slot.day);
        if (ri === -1 || ci === -1) return;

        const slotMode = slot.type === "Full Time" ? "full" : "specific";
        const existing = newGrid[ri][ci];

        if (existing && existing !== slotMode) {
          newGrid[ri][ci] = "both";
        } else {
          newGrid[ri][ci] = slotMode;
        }

        if (slotMode === "specific" && slot.startDate && slot.endDate) {
          loadedStart = slot.startDate.split("T")[0];
          loadedEnd = slot.endDate.split("T")[0];
        }
      });

      setGrid(newGrid);
      setSavedGrid(newGrid);
      if (loadedStart && loadedEnd) {
        setDateRange({ startDate: loadedStart, endDate: loadedEnd });
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
    } finally {
      setFetching(false);
    }
  };

  // Show green for ALL saved slots regardless of mode
  function getCellStyle(cellType) {
    return cellType !== null ? "td-cell td-green" : "td-cell td-empty";
  }

  const setCellForMode = (row, col, turnOn) => {
    setGrid((prev) =>
      prev.map((r, ri) =>
        r.map((c, ci) => {
          if (ri !== row || ci !== col) return c;
          if (turnOn) {
            if (c === null) return mode;
            if (c === mode) return c;
            return "both";
          } else {
            if (c === "both") return mode === "full" ? "specific" : "full";
            return null;
          }
        })
      )
    );
  };

  const handleCellClick = async (row, col) => {
    const cellType = grid[row][col];
    const isOn = cellType !== null;
    const wasSaved = savedGrid[row][col] !== null;

    if (isOn && wasSaved) {
      if (!(await confirmDialog("This slot is already saved. Remove it from your schedule?"))) {
        return;
      }
    }

    if (mode === "specific" && !isOn) {
      const hasDateRange = dateRange.startDate && dateRange.endDate;
      if (!hasDateRange) {
        setPendingCell({ row, col });
        setTempStartDate("");
        setTempEndDate("");
        setShowDateModal(true);
        return;
      }
    }

    setCellForMode(row, col, !isOn);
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
      setCellForMode(pendingCell.row, pendingCell.col, true);
      setPendingCell(null);
    }
  };

  const handleCancelDateModal = () => {
    setShowDateModal(false);
    setPendingCell(null);
  };

  const handleSaveSchedule = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Please login again.");

    const selectedSlots = [];
    grid.forEach((row, ri) => {
      row.forEach((cellType, ci) => {
        if (cellType !== null) {
          selectedSlots.push({ day: days[ci], time: timeSlots[ri] });
        }
      });
    });

    if (selectedSlots.length === 0) return alert("Please select at least one slot.");

    if (mode === "specific" && (!dateRange.startDate || !dateRange.endDate)) {
      return alert("Please set a start and end date for your specific-time schedule.");
    }

    const payload = {
      availabilityType: mode === "specific" ? "specific" : "full",
      startDate: mode === "specific" ? dateRange.startDate : null,
      endDate: mode === "specific" ? dateRange.endDate : null,
      slots: selectedSlots,
    };

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_STUDENT}/save-student-schedule`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(response.data?.message || "Saved successfully.");
      fetchSchedule();
    } catch (error) {
      const data = error.response?.data;
      alert((typeof data === "string" ? data : data?.message) || "Failed to save schedule");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (await confirmDialog("Reset your current selections back to what's saved?")) {
      fetchSchedule();
    }
  };

  return (
    <StudentLayout currentScreen="studentdashboard" onNavigate={onNavigate}>
      <p className="admin-welcome">Welcome : {userName}</p>

      <h2 className="td-heading">Select Your Availability</h2>

      {/* Specific time / Full time toggle hidden for now
      <div className="td-toggle-group">
        <button
          className={`td-toggle-btn ${mode === "specific" ? "td-toggle-active" : ""}`}
          onClick={() => setMode("specific")}
        >
          Learn for specific time
        </button>
        <button
          className={`td-toggle-btn ${mode === "full" ? "td-toggle-active" : ""}`}
          onClick={() => setMode("full")}
        >
          Learn Full Time
        </button>
      </div>

      {mode === "specific" && (
        <div className="td-date-range-info">
          {dateRange.startDate && dateRange.endDate ? (
            <p>
              Schedule duration: <strong>{formatDate(dateRange.startDate)}</strong> to{" "}
              <strong>{formatDate(dateRange.endDate)}</strong>{" "}
              <button type="button" className="td-edit-dates-btn" onClick={openEditDatesModal}>
                Change
              </button>
            </p>
          ) : (
            <p className="td-date-range-hint">
              Tap any time slot below to set your start and end date.
            </p>
          )}
        </div>
      )}
      */}
      <div className="td-legend">
        <span className="td-legend-item">
          <span className="td-legend-dot td-legend-green"></span> Available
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
                      className={getCellStyle(grid[ri][ci])}
                      onClick={() => handleCellClick(ri, ci)}
                    >
                      {grid[ri][ci] !== null && "✔"}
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
        <button className="td-cancel-btn" onClick={handleCancel}>
          Cancel
        </button>
      </div>

      {showDateModal && (
        <div className="td-modal-overlay" onClick={handleCancelDateModal}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Set Schedule Duration</h3>
            <p className="td-modal-subtitle">
              Choose the date range for your specific-time classes.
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
    </StudentLayout>
  );
}

export default StudentDashboard;