import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_STUDENT } from "../../assets/config";
import StudentLayout from "../../components/StudentLayout";
import "../../App.css";

const dayMap = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

// Works out the next real calendar date that matches the given day name
// (e.g. "Fri" -> the upcoming Friday's date, today included if today IS that day).
const getNextDateForDay = (dayAbbrev) => {
  if (!dayAbbrev) return null;
  const targetDay = dayMap[dayAbbrev.toLowerCase().trim().slice(0, 3)];
  if (targetDay === undefined) return null;

  const today = new Date();
  let diff = targetDay - today.getDay();
  if (diff < 0) diff += 7;

  const result = new Date(today);
  result.setDate(today.getDate() + diff);

  const yyyy = result.getFullYear();
  const mm = String(result.getMonth() + 1).padStart(2, "0");
  const dd = String(result.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const DURATION_UNITS = ["Days", "Weeks", "Months"];

const StudentFindTutor = ({ onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { day, time, course_id, course_name } = location.state || {};

  const [tutorsData, setTutorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Booking modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedTutorId, setSelectedTutorId] = useState(null);
  const [learningMode, setLearningMode] = useState("FullTime");
  const [learningDuration, setLearningDuration] = useState("");
  const [learningDurationUnit, setLearningDurationUnit] = useState("Weeks");
  const [sending, setSending] = useState(false);

  const nextDate = getNextDateForDay(day);

  useEffect(() => {
    if (!day || !time || !course_id) {
      alert("Missing search parameters. Returning to dashboard.");
      onNavigate("studentdashboard");
      return;
    }
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const profileRes = await fetch(`${API_STUDENT}/my-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const profile = await profileRes.json();

      const userLat = profile.latitude ?? 33.6844;
      const userLng = profile.longitude ?? 73.0479;

      const formattedTime = time.toLowerCase().replace(/\s/g, "");
      const formattedDay = day.toLowerCase().trim();

      const url = `${API_STUDENT}/search-by-time-location?day=${formattedDay}&time=${formattedTime}&userLat=${userLat}&userLng=${userLng}&courseId=${course_id}`;

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setTutorsData(Array.isArray(data) ? data : []);
      } else {
        setTutorsData([]);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = (tutorId) => {
    setSelectedTutorId(tutorId);
    setLearningMode("FullTime");
    setLearningDuration("");
    setLearningDurationUnit("Weeks");
    setShowModal(true);
  };

  const closeBookingModal = () => {
    if (sending) return;
    setShowModal(false);
    setSelectedTutorId(null);
  };

  const sendRequest = async () => {
    if (learningMode === "SpecificTime") {
      if (!learningDuration || Number(learningDuration) <= 0) {
        alert("Please enter a valid duration greater than zero.");
        return;
      }
    }

    try {
      setSending(true);
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Session expired. Please login again.");
        onNavigate("logout");
        return;
      }

      const response = await fetch(`${API_STUDENT}/create-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tutor_id: selectedTutorId,
          course_id: course_id,
          day: day,
          time: time,
          class_date: nextDate, // was missing — backend requires this
          learning_mode: learningMode,
          learning_duration: learningMode === "SpecificTime" ? Number(learningDuration) : null,
          learning_duration_unit: learningMode === "SpecificTime" ? learningDurationUnit : null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setShowModal(false);
        setSelectedTutorId(null);
        if (data?.tutor_unavailable === true) {
          let warningMessage = data?.note || "This tutor is unavailable for the selected time.";
          if (data?.next_available_day) {
            warningMessage += `\n\nAvailable next: ${data.next_available_day}`;
          }
          alert(`${data?.message || "Class request created successfully."}\n\n${warningMessage}`);
        } else {
          alert(data?.message || "Request sent successfully.");
        }
      } else {
        alert(data.message || "Request failed");
      }
    } catch (error) {
      console.error("Request Error:", error);
      alert("Error sending request.");
    } finally {
      setSending(false);
    }
  };

  const filteredTutors = tutorsData.filter((item) =>
    item?.tutor_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <StudentLayout currentScreen="findtutor" onNavigate={onNavigate}>
      <div className="find-tutor-container">
        <div className="selected-info-bar">
          {day}, {time} ({course_name})
        </div>

        {nextDate && (
          <div className="ft-date-card">
            <span className="ft-date-icon">📅</span>
            <span className="ft-date-text">{nextDate}</span>
          </div>
        )}

        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tutor..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="tutor-list-area">
          {loading ? (
            <div className="web-loader">Finding available tutors...</div>
          ) : filteredTutors.length > 0 ? (
            filteredTutors.map((tutor) => (
              <div key={tutor.tutor_id} className="tutor-card">
                <div className="tutor-card-top">
                  <h3 className="tutor-name">{tutor.tutor_name}</h3>
                  {tutor.total_reviews > 0 && (
                    <div className="tutor-rating-badge">
                      <span className="tutor-rating-star">⭐</span>
                      <span className="tutor-rating-value">
                        {tutor.average_rating.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="tutor-meta">
                  <p>📍 {tutor.location || "Unknown location"}</p>
                  <p>🚶 {tutor.distance ? tutor.distance.toFixed(2) : "0.00"} km away</p>
                  <p>📝 {tutor.total_reviews} {tutor.total_reviews === 1 ? "Review" : "Reviews"}</p>
                </div>
                <button
                  className="request-action-btn"
                  onClick={() => openBookingModal(tutor.tutor_id)}
                >
                  Request
                </button>
              </div>
            ))
          ) : (
            <div className="no-tutors">No tutors found for this time in your area.</div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="custom-modal-overlay" onClick={closeBookingModal}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Class Request</h3>
            <p className="scl-modal-subtitle">
              {day}, {time} ({course_name})
            </p>

            <label className="td-modal-label">Learning Mode</label>
            <div className="td-toggle-group">
              <button
                className={`td-toggle-btn ${learningMode === "FullTime" ? "td-toggle-active" : ""}`}
                onClick={() => setLearningMode("FullTime")}
              >
                Full Time
              </button>
              <button
                className={`td-toggle-btn ${learningMode === "SpecificTime" ? "td-toggle-active" : ""}`}
                onClick={() => setLearningMode("SpecificTime")}
              >
                Specific Time
              </button>
            </div>

            {learningMode === "SpecificTime" && (
              <>
                <label className="td-modal-label">Duration Value</label>
                <input
                  type="number"
                  min="1"
                  className="td-modal-input"
                  placeholder="e.g. 4"
                  value={learningDuration}
                  onChange={(e) => setLearningDuration(e.target.value)}
                />

                <label className="td-modal-label">Duration Unit</label>
                <select
                  className="td-modal-input"
                  value={learningDurationUnit}
                  onChange={(e) => setLearningDurationUnit(e.target.value)}
                >
                  {DURATION_UNITS.map((unit) => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </>
            )}

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={sendRequest} disabled={sending}>
                {sending ? "Sending..." : "Submit Request"}
              </button>
              <button className="td-cancel-btn" onClick={closeBookingModal} disabled={sending}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentFindTutor;