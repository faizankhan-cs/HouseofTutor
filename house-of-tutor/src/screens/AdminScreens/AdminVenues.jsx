import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoBusinessOutline,
  IoPeopleOutline,
  IoCalendarOutline,
  IoGridOutline,
  IoCloseOutline,
  IoChevronDownOutline,
  IoChevronUpOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import RoomActions from "../../components/RoomActions"; // [FRIEND-B1]
import { API_ADMIN } from "../../assets/config";

// Same slot strings as TeacherDashboard so venue times match tutors' saved schedules
const timeSlots = [
  "8:00-9:00 am", "9:00-10:00 am", "10:00-11:00 am", "11:00-12:00 am",
  "12:00-1:00 pm", "1:00-2:00 pm", "2:00-3:00 pm", "3:00-4:00 pm",
  "4:00-5:00 pm", "5:00-6:00 pm", "6:00-7:00 pm", "7:00-8:00 pm",
  "8:00-9:00 pm", "9:00-10:00 pm"
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const fullDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const slotKey = (day, time) => `${day}|${time}`;

const getInitials = (name) => {
  if (!name) return "LT";
  return name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase();
};

const formatDate = (value) => (value ? String(value).slice(0, 10) : "—");

function AdminVenues({ onNavigate }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRoom, setExpandedRoom] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [selectedSlots, setSelectedSlots] = useState([]); // [{ day, time, startDate, endDate }]
  const [saving, setSaving] = useState(false);

  const [showGrid, setShowGrid] = useState(false);
  const [gridSelection, setGridSelection] = useState(new Set());

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_ADMIN}/get-lt-rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(Array.isArray(response.data?.rooms) ? response.data.rooms : []);
    } catch (error) {
      console.error("Fetch venues error:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRoom = (id) => {
    setExpandedRoom((prev) => (prev === id ? null : id));
  };

  const resetForm = () => {
    setRoomName("");
    setCapacity("");
    setSelectedSlots([]);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    resetForm();
  };

  // ---------- schedule grid ----------
  const openGrid = () => {
    setGridSelection(new Set(selectedSlots.map((s) => slotKey(s.day, s.time))));
    setShowGrid(true);
  };

  const toggleCell = (day, time) => {
    setGridSelection((prev) => {
      const next = new Set(prev);
      const key = slotKey(day, time);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSaveGrid = () => {
    // keep dates already entered for slots that stay selected; order by day then time
    const next = [];
    days.forEach((day) => {
      timeSlots.forEach((time) => {
        if (!gridSelection.has(slotKey(day, time))) return;
        const existing = selectedSlots.find((s) => s.day === day && s.time === time);
        next.push(existing || { day, time, startDate: "", endDate: "" });
      });
    });
    setSelectedSlots(next);
    setShowGrid(false);
  };

  const updateSlotDate = (index, field, value) => {
    setSelectedSlots((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const removeSlot = (index) => {
    setSelectedSlots((prev) => prev.filter((_, i) => i !== index));
  };

  // ---------- save venue ----------
  const handleSaveVenue = async () => {
    if (!roomName.trim()) return alert("Please enter venue name");
    if (!capacity || Number(capacity) <= 0) return alert("Capacity must be greater than 0");
    if (selectedSlots.length === 0) return alert("Please select at least one schedule slot");

    for (const s of selectedSlots) {
      if (s.startDate && s.endDate && new Date(s.endDate) < new Date(s.startDate)) {
        return alert(`End date cannot be before start date for ${s.day} ${s.time}`);
      }
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_ADMIN}/add-lt-room`,
        {
          roomName: roomName.trim(),
          capacity: Number(capacity),
          schedules: selectedSlots.map((s) => ({
            day: fullDays[days.indexOf(s.day)],
            time: s.time,
            startDate: s.startDate || null,
            endDate: s.endDate || null,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(response.data?.message || "Venue added successfully");
      setShowForm(false);
      resetForm();
      fetchRooms();
    } catch (error) {
      console.error("Add venue error:", error);
      alert(error.response?.data?.message || "Failed to add venue");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout currentScreen="adminvenues" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Venue Management</h2>
        <p className="admin-subject-subtitle">Learning venues (LT rooms) and their available schedule</p>
      </div>

      {!loading && (
        <div className="admin-stats-banner">
          <div className="admin-stats-banner-left">
            <IoBusinessOutline />
            <span>Total Rooms: <span className="admin-stats-banner-count">{rooms.length}</span></span>
          </div>
        </div>
      )}

      {loading ? (
        <p className="loader">Loading venues...</p>
      ) : rooms.length > 0 ? (
        rooms.map((room) => {
          const isExpanded = expandedRoom === room.ltRoomId;
          const schedules = [...(room.schedules || [])].sort((a, b) =>
            (fullDays.indexOf(a.day) - fullDays.indexOf(b.day)) ||
            (timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time))
          );
          const statusKey = (room.status || "").toLowerCase() === "active" ? "approved" : "blocked";
          return (
            <div className="admin-teacher-card" key={room.ltRoomId}>
              <div className="atc-tutor-top" style={{ cursor: "pointer" }} onClick={() => toggleRoom(room.ltRoomId)}>
                <div className="atc-identity">
                  <span className="admin-avatar-circle">{getInitials(room.roomName)}</span>
                  <p className="admin-teacher-name">{room.roomName}</p>
                </div>
                <div className="atc-status-chevron">
                  <span className="admin-total-badge">{schedules.length} slot(s)</span>
                  <span className={`admin-status-pill ${statusKey}`}>
                    <span className="dot"></span> {room.status}
                  </span>
                  {isExpanded ? <IoChevronUpOutline className="atc-chevron" /> : <IoChevronDownOutline className="atc-chevron" />}
                </div>
              </div>

              <div className="atc-meta-stack">
                <div className="admin-detail-item">
                  <IoPeopleOutline />
                  <span>Capacity: <strong>{room.capacity} Students</strong></span>
                </div>
                <RoomActions room={room} onChanged={fetchRooms} /> {/* [FRIEND-B1] */}
              </div>

              {isExpanded && (
                schedules.length > 0 ? (
                  <div className="tdc-table-wrap av-schedule-wrap">
                    <table className="tdc-table">
                      <thead>
                        <tr>
                          <th className="tdc-col-left">Day</th>
                          <th>Time</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedules.map((s) => (
                          <tr key={s.ltScheduleId}>
                            <td className="tdc-col-left"><strong>{s.day}</strong></td>
                            <td className="tdc-nowrap">{s.time}</td>
                            <td>{formatDate(s.startDate)}</td>
                            <td>{formatDate(s.endDate)}</td>
                            <td>{s.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="no-data">No schedule added for this venue.</p>
                )
              )}
            </div>
          );
        })
      ) : (
        <p className="no-data">No venues found.</p>
      )}

      <div className="admin-subject-add-row">
        <button className="admin-subject-add-btn" onClick={() => setShowForm(true)}>
          + Add Venue
        </button>
      </div>

      {/* ---------- Add venue modal ---------- */}
      {showForm && (
        <div className="td-modal-overlay" onClick={closeForm}>
          <div className="td-modal-box av-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="av-modal-header">
              <div>
                <h3 className="td-modal-title">Add New Venue</h3>
                <p className="td-modal-subtitle">Add LT / Learning Venue</p>
              </div>
              <button className="av-close-btn" onClick={closeForm} disabled={saving}><IoCloseOutline /></button>
            </div>

            <div className="av-form-row">
              <div>
                <label className="td-modal-label">Venue Name</label>
                <input
                  type="text"
                  className="td-modal-input"
                  placeholder="e.g. LT Room 1"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  disabled={saving}
                />
              </div>
              <div>
                <label className="td-modal-label">Capacity</label>
                <input
                  type="number"
                  min="1"
                  className="td-modal-input"
                  placeholder="e.g. 30"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="av-schedule-head">
              <div>
                <label className="td-modal-label">Available Schedule ({selectedSlots.length})</label>
                <span className="av-hint">Select grid slots for venue availability. Dates are optional.</span>
              </div>
              <button className="td-save-btn av-grid-btn" onClick={openGrid} disabled={saving}>
                <IoGridOutline /> Select Schedule Grid
              </button>
            </div>

            {selectedSlots.length > 0 ? (
              <div className="tdc-table-wrap av-slots-wrap">
                <table className="tdc-table av-slots-table">
                  <thead>
                    <tr>
                      <th className="tdc-col-left">Day</th>
                      <th>Time</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSlots.map((s, i) => (
                      <tr key={slotKey(s.day, s.time)}>
                        <td className="tdc-col-left"><strong>{fullDays[days.indexOf(s.day)]}</strong></td>
                        <td className="tdc-nowrap">{s.time}</td>
                        <td>
                          <input
                            type="date"
                            className="td-modal-input"
                            value={s.startDate}
                            onChange={(e) => updateSlotDate(i, "startDate", e.target.value)}
                            disabled={saving}
                          />
                        </td>
                        <td>
                          <input
                            type="date"
                            className="td-modal-input"
                            min={s.startDate || undefined}
                            value={s.endDate}
                            onChange={(e) => updateSlotDate(i, "endDate", e.target.value)}
                            disabled={saving}
                          />
                        </td>
                        <td>
                          <button className="av-remove-btn" onClick={() => removeSlot(i)} disabled={saving}>
                            <IoCloseOutline />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="av-empty">
                <IoCalendarOutline />
                <strong>No Schedule Added</strong>
                <span>Click "Select Schedule Grid" to choose timings.</span>
              </div>
            )}

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={handleSaveVenue} disabled={saving}>
                {saving ? "Saving..." : "Save Venue"}
              </button>
              <button className="td-cancel-btn" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Schedule grid modal ---------- */}
      {showGrid && (
        <div className="td-modal-overlay av-grid-overlay" onClick={() => setShowGrid(false)}>
          <div className="td-modal-box av-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="av-modal-header">
              <div>
                <h3 className="td-modal-title">Select Schedule</h3>
                <p className="td-modal-subtitle">Click slots to toggle selection ({gridSelection.size} selected)</p>
              </div>
              <button className="av-close-btn" onClick={() => setShowGrid(false)}><IoCloseOutline /></button>
            </div>

            <div className="td-table-wrapper">
              <table className="td-table">
                <thead>
                  <tr>
                    <th className="td-th-time">Time</th>
                    {days.map((d) => (
                      <th className="td-th" key={d}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((time) => (
                    <tr key={time}>
                      <td className="td-time">{time}</td>
                      {days.map((day) => {
                        const selected = gridSelection.has(slotKey(day, time));
                        return (
                          <td
                            key={day}
                            className={`td-cell ${selected ? "td-green" : "td-empty"}`}
                            onClick={() => toggleCell(day, time)}
                          >
                            {selected && "✔"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={handleSaveGrid}>Save Schedule</button>
              <button className="td-cancel-btn" onClick={() => setGridSelection(new Set())}>Clear All</button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}

export default AdminVenues;
