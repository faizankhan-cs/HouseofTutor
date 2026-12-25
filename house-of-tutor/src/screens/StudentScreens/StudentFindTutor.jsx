import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  IoChevronBack, IoSearchOutline, IoLocationOutline, IoStar, IoStarOutline, IoSchoolOutline,
  IoCashOutline, IoSend, IoPeopleOutline, IoHomeOutline, IoClose, IoCheckmarkCircle,
  IoInformationCircleOutline, IoPersonOutline, IoCodeSlashOutline, IoOptionsOutline,
} from "react-icons/io5";
import { API_STUDENT } from "../../assets/config";
import StudentLayout from "../../components/StudentLayout";
import TutorProfileModal from "../../components/TutorProfileModal"; // [FRIEND-B1]
import RoadTime from "../../components/RoadTime"; // [FRIEND-B9]
import AdvancedFilters from "../../components/AdvancedFilters";
import { NO_FILTERS, countFilters, matchesFilters } from "../../components/tutorFilters";

const DURATION_UNITS = ["Days", "Weeks", "Months"];

const SORT_OPTIONS = [
  { key: "institute", label: "Institute" },
  { key: "feedback", label: "Feedback" },
  { key: "grade", label: "Grade" },
  { key: "fee", label: "Payment" },
];

function formatCountdown(deadline) {
  if (!deadline) return null;
  const diffMs = new Date(deadline).getTime() - Date.now();
  if (diffMs <= 0) return "00:00";
  const totalSeconds = Math.floor(diffMs / 1000);
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

const StudentFindTutor = ({ onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { course_id, course_name, teachingMode, userLat, userLng, plan } = location.state || {};

  const [tutorsData, setTutorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("feedback");
  const [selectedIds, setSelectedIds] = useState([]); // Non-Visiting multi-select, in selection (queue) order

  // Booking modal state
  const [showModal, setShowModal] = useState(false);
  const [modalTutors, setModalTutors] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]); // Visiting: slots picked in the modal
  const [requiredSlots, setRequiredSlots] = useState(1); // weekly slots the enrolled plan needs per tutor
  const [enrolledPlanType, setEnrolledPlanType] = useState(plan?.type || "");
  const [searchMessage, setSearchMessage] = useState("");
  const [learningMode, setLearningMode] = useState("FullTime");
  const [learningDuration, setLearningDuration] = useState("");
  const [learningDurationUnit, setLearningDurationUnit] = useState("Weeks");
  const [startDate, setStartDate] = useState("");
  const [sending, setSending] = useState(false);
  const [profileId, setProfileId] = useState(null); // [FRIEND-B1]
  const [filters, setFilters] = useState(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  // Post-send confirmation state
  const [confirmation, setConfirmation] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const countdownRef = useRef(null);

  useEffect(() => {
    if (!course_id || !teachingMode) {
      alert("Missing search parameters. Returning to your courses.");
      onNavigate("studentcourses");
      return;
    }
    fetchTutors();
  }, [sortBy]);

  useEffect(() => {
    if (!confirmation?.response_deadline) return;
    setCountdown(formatCountdown(confirmation.response_deadline));
    countdownRef.current = setInterval(() => {
      setCountdown(formatCountdown(confirmation.response_deadline));
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [confirmation]);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const url =
        teachingMode === "Visiting"
          ? `${API_STUDENT}/search-by-time-location-visiting-tutor?userLat=${userLat}&userLng=${userLng}&courseId=${course_id}&sortBy=${sortBy}&includeUrgent=true`
          : `${API_STUDENT}/search-non-visiting-tutors?courseId=${course_id}&sortBy=${sortBy}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok) {
        setTutorsData(Array.isArray(data.tutors) ? data.tutors : []);
        setSearchMessage("");
        if (data.required_slots_per_week) setRequiredSlots(data.required_slots_per_week);
        if (data.plan_type) setEnrolledPlanType(data.plan_type);
      } else {
        setTutorsData([]);
        setSearchMessage(data?.message || "");
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTutor = (tutorId) => {
    setSelectedIds((prev) =>
      prev.includes(tutorId) ? prev.filter((id) => id !== tutorId) : [...prev, tutorId]
    );
  };

  // Each tutor has their own weekly slots (1, 2 or 4 depending on the enrolled plan).
  // Visiting: the slots picked in the modal.
  // Non-Visiting: that tutor's first open slots (the first one is shown in the table).
  const getTutorSlots = (tutor) =>
    isVisiting
      ? selectedSlots
      : (tutor.common_slots || []).filter((s) => s.is_available !== false).slice(0, requiredSlots);

  // Visiting: [tutor]. Non-Visiting: every ticked tutor, in the order they were ticked.
  const openBookingModal = (tutors) => {
    if (!isVisiting) {
      const unavailable = tutors.find((t) => getTutorSlots(t).length < requiredSlots);
      if (unavailable) {
        alert(`${unavailable.tutor_name || "A selected tutor"} does not have ${requiredSlots} available slot(s) for your plan. Please untick this tutor.`);
        return;
      }
    }
    setModalTutors(tutors);
    setSelectedSlots([]);
    setLearningMode("FullTime");
    setLearningDuration("");
    setLearningDurationUnit("Weeks");
    setStartDate("");
    setShowModal(true);
  };

  const removeModalTutor = (tutorId) => {
    const remaining = modalTutors.filter((t) => t.tutor_id !== tutorId);
    setSelectedSlots([]);
    if (remaining.length === 0) {
      setShowModal(false);
      setModalTutors([]);
      return;
    }
    setModalTutors(remaining);
    setSelectedIds((prev) => prev.filter((id) => id !== tutorId));
  };

  const todayString = () => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
  };

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) => {
      if (prev.includes(slot)) return prev.filter((s) => s !== slot);
      if (prev.length >= requiredSlots) return prev;
      return [...prev, slot];
    });
  };

  const closeBookingModal = () => {
    if (sending) return;
    setShowModal(false);
    setModalTutors([]);
    setSelectedSlots([]);
  };

  // Visiting only: the single tutor's slots to pick from.
  const getModalSlots = () => (modalTutors.length === 0 ? [] : modalTutors[0].common_slots || []);

  const sendRequest = async () => {
    // Every tutor carries their own day and time, in selection (queue) order.
    const tutorRequests = [];
    const seenTutorIds = new Set();
    for (const t of modalTutors) {
      const slots = getTutorSlots(t);
      const tutorId = Number(t.tutor_id);
      if (!Number.isInteger(tutorId) || tutorId <= 0) {
        alert("Invalid tutor selected.");
        return;
      }
      if (slots.length !== requiredSlots) {
        alert(
          isVisiting
            ? `Your plan needs exactly ${requiredSlots} weekly slot(s). Please select ${requiredSlots}.`
            : `${t.tutor_name || "A selected tutor"} does not have ${requiredSlots} available slot(s).`
        );
        return;
      }
      if (slots.some((sl) => !String(sl.day || "").trim() || !String(sl.time || "").trim())) {
        alert(`Day or time is missing for ${t.tutor_name || "a selected tutor"}.`);
        return;
      }
      if (seenTutorIds.has(tutorId)) {
        alert("A tutor cannot be selected more than once.");
        return;
      }
      seenTutorIds.add(tutorId);
      tutorRequests.push({
        tutor_id: tutorId,
        day: String(slots[0].day).trim(),
        time: String(slots[0].time).trim(),
        slots: slots.map((sl) => ({ day: String(sl.day).trim(), time: String(sl.time).trim() })),
      });
    }
    if (tutorRequests.length === 0) {
      alert("Select at least one tutor.");
      return;
    }
    if (learningMode === "SpecificTime") {
      if (!learningDuration || Number(learningDuration) <= 0) {
        alert("Please enter a valid duration greater than zero.");
        return;
      }
    }

    if (startDate && startDate < todayString()) {
      alert("Start date cannot be in the past.");
      return;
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
          course_id: course_id,
          ...(isVisiting && { userLat, userLng }), // [MARYAM-M6]
          tutor_requests: tutorRequests,
          learning_mode: learningMode,
          learning_duration: learningMode === "SpecificTime" ? Number(learningDuration) : null,
          learning_duration_unit: learningMode === "SpecificTime" ? learningDurationUnit : null,
          start_date: startDate || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setShowModal(false);
        setConfirmation({ ...data, tutor_name: modalTutors[0].tutor_name });
        setModalTutors([]);
        setSelectedIds([]);
        setSelectedSlots([]);
      } else {
        const dup = Array.isArray(data.duplicate_tutor_ids) && data.duplicate_tutor_ids.length > 0
          ? `\nDuplicate Tutor IDs: ${data.duplicate_tutor_ids.join(", ")}`
          : "";
        const extra = data.required_slots_per_week
          ? `\nRequired slots per week: ${data.required_slots_per_week}${data.selected_slots != null ? ` (you selected ${data.selected_slots})` : ""}`
          : "";
        alert((data.message || data.error || "Request failed") + dup + extra);
      }
    } catch (error) {
      console.error("Request Error:", error);
      alert("Error sending request.");
    } finally {
      setSending(false);
    }
  };

  const closeConfirmation = () => {
    clearInterval(countdownRef.current);
    setConfirmation(null);
    navigate("/student-courses");
  };

  const filteredTutors = tutorsData.filter((item) => {
    if (!matchesFilters(item, filters)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item?.tutor_name || "").toLowerCase().includes(q) ||
      (item?.institute || "").toLowerCase().includes(q) ||
      (item?.previous_teachers || []).some(
        (p) =>
          (p.teacher_name || "").toLowerCase().includes(q) ||
          (p.institute || "").toLowerCase().includes(q)
      )
    );
  });

  const isVisiting = teachingMode === "Visiting";
  const filterCount = countFilters(filters);

  // a tutor hidden by the filters must not stay ticked
  const applyFilters = (next) => {
    setFilters(next);
    setShowFilters(false);
    setSelectedIds((prev) => prev.filter((id) => {
      const tutor = tutorsData.find((t) => t.tutor_id === id);
      return tutor && matchesFilters(tutor, next);
    }));
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <StudentLayout currentScreen="findtutor" onNavigate={onNavigate}>
      <div className="tsp-header">
        <button className="tsp-back" onClick={() => onNavigate("studentcourses")} title="Back to courses">
          <IoChevronBack />
        </button>
        <div style={{ flex: 1 }}>
          <h2 className="tsp-title">{teachingMode} Tutors — {course_name}</h2>
          <p className="tsp-subtitle">
            {isVisiting
              ? "Tutors near you who can come to your location and match your schedule"
              : "Online tutors whose schedule matches yours"}
          </p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {filteredTutors.length} {filteredTutors.length === 1 ? "tutor" : "tutors"}
          </span>
        )}
      </div>

      {!isVisiting && (
        <div className="nvt-banner">
          <IoHomeOutline />
          <div>
            <strong>Non-Visiting Learning</strong>
            <span>You will attend your class at the tutor's location in an available LT room.</span>
          </div>
        </div>
      )}

      <div className="nvt-sort">
        <span className="nvt-sort-label">Sort by:</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            className={`nvt-chip ${sortBy === opt.key ? "nvt-chip-active" : ""}`}
            onClick={() => setSortBy(opt.key)}
          >
            {opt.key === "fee" && isVisiting ? "Fee" : opt.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <div className="tas2-search tsf-search" style={{ flex: 1 }}>
        <IoSearchOutline />
        <input
          type="text"
          placeholder={isVisiting ? "Search tutor, teacher, institute..." : "Search tutor, previous tutor, institute..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
        <button type="button" className="tdc-btn tdc-btn-outline" onClick={() => setShowFilters(true)}>
          <IoOptionsOutline /> Advanced filters{filterCount > 0 ? ` (${filterCount})` : ""}
        </button>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoSearchOutline />
          <p>Finding available tutors...</p>
        </div>
      ) : filteredTutors.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                {!isVisiting && <th></th>}
                <th className="tdc-col-left">Tutor</th>
                <th>Rating</th>
                <th>Institute</th>
                <th>Grade</th>
                <th>Hourly Rate</th>
                <th>Lab</th>
                <th>Languages</th>
                <th className="tdc-col-left">Previous Teachers</th>
                {isVisiting && <th>Distance</th>}
                {isVisiting ? <th>Matching Slots</th> : <th>LT Room</th>}
                {!isVisiting && <th>Available Slot</th>}
                {isVisiting && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTutors.map((tutor) => {
                const grade = (tutor.grade || "").toUpperCase();
                const openSlotList = (tutor.common_slots || []).filter((s) => s.is_available !== false);
                const openSlots = openSlotList.length;
                const firstSlot = openSlotList[0];
                return (
                  <tr key={tutor.tutor_id}>
                    {!isVisiting && (
                      <td>
                        <input
                          type="checkbox"
                          className="nvt-check"
                          checked={selectedIds.includes(tutor.tutor_id)}
                          onChange={() => toggleTutor(tutor.tutor_id)}
                        />
                      </td>
                    )}
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(tutor.tutor_name)}</div>
                        <div>
                          <div className="tdc-name">{tutor.tutor_name}</div>
                          {/* [FRIEND-B1] */}
                          <button type="button" className="tdc-btn tdc-btn-outline" onClick={() => setProfileId(tutor.tutor_id)}>Profile &amp; ♥</button>
                          <div className="tas2-muted tsf-sub">
                            <IoLocationOutline /> {tutor.location || (isVisiting ? "Location unavailable" : "Online")}
                          </div>
                          {(tutor.qualification || tutor.experience) && (
                            <div className="tas2-muted tsf-sub">
                              {[tutor.qualification, tutor.experience ? `${tutor.experience} years` : null]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="tdc-nowrap">
                      {tutor.total_reviews > 0 ? (
                        <div className="tsf-rating">
                          <span className="tsf-stars">
                            {[1, 2, 3, 4, 5].map((n) => (
                              n <= Math.round(tutor.average_rating) ? <IoStar key={n} /> : <IoStarOutline key={n} />
                            ))}
                          </span>
                          <div className="tas2-muted tsf-sub">
                            {tutor.average_rating.toFixed(1)} · {tutor.total_reviews} {tutor.total_reviews === 1 ? "review" : "reviews"}
                          </div>
                        </div>
                      ) : (
                        <span className="tas2-muted">No reviews</span>
                      )}
                    </td>
                    <td>
                      <span className="tas2-institute"><IoSchoolOutline /> {tutor.institute || "N/A"}</span>
                    </td>
                    <td>
                      <span className={`tas2-grade ${grade ? `tas2-grade-${grade.toLowerCase()}` : ""}`}>
                        {grade ? `Grade ${grade}` : "N/A"}
                      </span>
                    </td>
                    <td className="tdc-nowrap">
                      <span className="tas2-rate">
                        <IoCashOutline className="tas2-rate-icon" />
                        <strong>Rs. {tutor.hourly_rate}</strong>
                        <span className="tas2-muted"> / hr</span>
                      </span>
                        {tutor.is_urgent_tutor && ( // [MARYAM-M6]
                          <div className="tdc-type" title={`Outside the tutor's normal radius. Normal rate Rs. ${tutor.normal_hourly_rate}`}>
                            Urgent · Double fee
                          </div>
                        )}
                    </td>
                    <td className="tdc-nowrap">
                      {tutor.lab_completed == null ? (
                        <span className="tas2-muted">—</span>
                      ) : tutor.lab_completed ? (
                        <span className="tsf-lab tsf-lab-yes"><IoCheckmarkCircle /> Lab completed</span>
                      ) : (
                        <span className="tsf-lab tsf-lab-no">Lab not completed</span>
                      )}
                    </td>
                    <td>
                      {(tutor.programming_languages || []).length > 0 ? (
                        <div className="tsf-chips">
                          {tutor.programming_languages.map((l) => (
                            <span className="tsf-chip" key={l.language_id}>{l.language_name}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="tas2-muted">—</span>
                      )}
                    </td>
                    <td className="tdc-col-left">
                      {(tutor.previous_teachers || []).length > 0 ? (
                        <div className="tsf-prev">
                          {tutor.previous_teachers.map((p) => (
                            <div key={p.previous_teacher_id} className="tsf-prev-item">
                              <IoPersonOutline /> {p.teacher_name}
                              {(p.institute || p.study_year) && (
                                <span className="tas2-muted">
                                  {" "}· {[p.institute, p.study_year].filter(Boolean).join(" · ")}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="tas2-muted">—</span>
                      )}
                    </td>
                    {isVisiting && (
                      <td className="tdc-nowrap">
                        <span className="tdc-type">
                          {tutor.distance != null ? tutor.distance.toFixed(2) : "0.00"} km
                        </span>
                        <div><RoadTime tutorId={tutor.tutor_id} /></div>
                      </td>
                    )}
                    {isVisiting ? (
                      <>
                        <td>
                          <span className="tdc-count">{openSlots} {openSlots === 1 ? "slot" : "slots"}</span>
                        </td>
                        <td className="tdc-nowrap">
                          <div className="tdc-actions">
                            <button className="tdc-btn tdc-btn-primary" onClick={() => openBookingModal([tutor])}>
                              <IoSend /> Request
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          {firstSlot && firstSlot.lt_room_name ? (
                            <div className="nvt-room">
                              <span className="nvt-room-name">{firstSlot.lt_room_name}</span>
                              <span className="tas2-muted">
                                Capacity: {firstSlot.lt_room_capacity} · Booked: {firstSlot.lt_booked_count}
                              </span>
                              <span className="nvt-remaining">Remaining: {firstSlot.lt_remaining_capacity}</span>
                            </div>
                          ) : (
                            <span className="tas2-muted">No LT room available</span>
                          )}
                        </td>
                        <td>
                          {firstSlot ? (
                            <div className="nvt-slot">
                              <span className="tdc-strong">{firstSlot.day}</span>
                              <span className="tdc-time">{firstSlot.time}</span>
                              <span className="tas2-muted">{firstSlot.availability_message}</span>
                            </div>
                          ) : (
                            <span className="tas2-muted">No slot available</span>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!isVisiting && (
            <div className="nvt-selectbar">
              <span className="tas2-muted">
                {selectedIds.length === 0
                  ? "Tick one or more tutors to send a request"
                  : `${selectedIds.length} ${selectedIds.length === 1 ? "tutor" : "tutors"} selected`}
              </span>
              <button
                className="tdc-btn tdc-btn-primary"
                disabled={selectedIds.length === 0}
                onClick={() =>
                  openBookingModal(
                    selectedIds
                      .map((id) => tutorsData.find((t) => t.tutor_id === id))
                      .filter(Boolean)
                  )
                }
              >
                <IoSend /> Select Tutor{selectedIds.length > 1 ? "s" : ""}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>{searchMessage || (filterCount > 0 && tutorsData.length > 0 ? "No tutors match your filters." : "No tutors found for this course in your area.")}</p>
        </div>
      )}

      {showModal && (
        <div className="custom-modal-overlay" onClick={closeBookingModal}>
          <div className="custom-modal fsr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fsr-header">
              <h3 className="scl-modal-title">Class Request</h3>
              <p className="fsr-subtitle">
                {modalTutors.length} {modalTutors.length === 1 ? "tutor" : "tutor(s)"} selected · {course_name}
              </p>
            </div>

            <label className="td-modal-label">Selected Tutors</label>
            <div className="fsr-tutor-list">
              {modalTutors.map((t, i) => {
                const room = (t.common_slots || []).find((s) => s.lt_room_name);
                const tutorSlotList = !isVisiting ? getTutorSlots(t) : [];
                return (
                  <div className="fsr-tutor-item" key={t.tutor_id}>
                    <div>
                      <div className="fsr-tutor-name">
                        {modalTutors.length > 1 ? `${i + 1}. ` : ""}{t.tutor_name}
                      </div>
                      <div className="tas2-muted">{t.institute || "N/A"}</div>
                      {tutorSlotList.map((sl, k) => (
                        <div className="fsr-tutor-room" key={k}>
                          Day: {sl.day} · Time: {sl.time}
                        </div>
                      ))}
                      {!isVisiting && room && (
                        <div className="fsr-tutor-room">
                          {room.lt_room_name} · Remaining: {room.lt_remaining_capacity}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="fsr-remove"
                      title="Remove tutor"
                      disabled={sending}
                      onClick={() => removeModalTutor(t.tutor_id)}
                    >
                      <IoClose />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="fsr-note">
              <IoInformationCircleOutline />
              <p>
                The first selected tutor receives your request first. If they do not accept within 2
                minutes, the request moves to the next selected tutor. Each tutor keeps their own
                selected day and time.
              </p>
            </div>

            {isVisiting && (
              <label className="td-modal-label">
                Select Slot{requiredSlots > 1 ? `s (choose exactly ${requiredSlots})` : ""}
              </label>
            )}
            {!isVisiting ? null : getModalSlots().length > 0 ? (
              <div className="fsr-slot-grid">
                {getModalSlots().map((slot, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={slot.is_available === false}
                    title={slot.is_available === false ? slot.availability_message : ""}
                    className={`fsr-slot ${selectedSlots.includes(slot) ? "fsr-slot-active" : ""}`}
                    onClick={() => toggleSlot(slot)}
                  >
                    <span className="fsr-slot-day">{slot.day}</span>
                    <span className="fsr-slot-time">{slot.time}</span>
                    {modalTutors.length === 1 && slot.lt_room_name && (
                      <span className="td-slot-meta">
                        LT: {slot.lt_room_name} · {slot.lt_remaining_capacity}/{slot.lt_room_capacity} seats left
                      </span>
                    )}
                    {slot.is_available === false && slot.availability_message && (
                      <span className="td-slot-meta">{slot.availability_message}</span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <p className="no-data">No common slots available.</p>
            )}

            {isVisiting && selectedSlots.length > 0 && (
              <div className="fsr-selected-slot">
                <div className="fsr-selected-slot-title">
                  Selected Schedule ({selectedSlots.length}/{requiredSlots})
                </div>
                {selectedSlots.map((sl, k) => (
                  <div key={k}>{sl.day} · {sl.time}</div>
                ))}
              </div>
            )}

            {/* <label className="td-modal-label">Learning Mode</label>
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

            <label className="td-modal-label">Course Plan</label>
            <div className="fsr-note fsr-note-success">
              <IoCheckmarkCircle />
              <p>
                {enrolledPlanType ? `${enrolledPlanType} plan` : "Your enrolled plan"}
                {plan?.weeks ? ` - ${plan.weeks} weeks, ${plan.perWeek} class(es) per week` : ""}.
                This plan was chosen when you added the course, so each tutor needs exactly {requiredSlots} weekly slot(s).
              </p>
            </div>

            <label className="td-modal-label">Preferred Start Date</label>
            <input
              type="date"
              className="td-modal-input"
              min={todayString()}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={sending}
            />
            <p className="fsr-plan-hint">Optional. This date cannot be in the past.</p> */}

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={sendRequest} disabled={sending}>
                <IoSend /> {sending ? "Sending..." : `Send Request to ${modalTutors.length} Tutor${modalTutors.length > 1 ? "s" : ""}`}
              </button>
              <button className="td-cancel-btn" onClick={closeBookingModal} disabled={sending}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmation && (
        <div className="custom-modal-overlay" onClick={closeConfirmation}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Request Sent</h3>
            <div className="request-confirm-card">
              <p className="request-confirm-line">
                <strong>{confirmation.tutor_name}</strong> is being asked first
                {confirmation.total_tutors > 1 ? ` (1 of ${confirmation.total_tutors} in queue)` : ""}.
              </p>
              {countdown && (
                <p className="request-confirm-countdown">⏱ They have {countdown} to respond</p>
              )}
              {Array.isArray(confirmation.tutor_requests) && confirmation.tutor_requests.length > 0 && (
                <div className="request-confirm-line">
                  {confirmation.tutor_requests.map((r) => (
                    <div key={r.request_id}>
                      {r.tutor_sequence}. Tutor #{r.tutor_id} — {r.day}, {r.time} ({r.status})
                    </div>
                  ))}
                </div>
              )}
              <p className="request-confirm-note">
                This timer is only a local estimate and won't update live. You'll be notified in
                your Classes once a tutor accepts the request.
              </p>
            </div>
            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={closeConfirmation}>Done</button>
            </div>
          </div>
        </div>
      )}
      {showFilters && (
        <AdvancedFilters value={filters} showDistance={isVisiting} onApply={applyFilters} onClose={() => setShowFilters(false)} />
      )}
      {profileId && <TutorProfileModal tutorId={profileId} courseId={course_id} onClose={() => setProfileId(null)} />}
    </StudentLayout>
  );
};

export default StudentFindTutor;
