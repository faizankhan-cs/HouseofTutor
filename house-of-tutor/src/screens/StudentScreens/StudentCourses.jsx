import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_STUDENT } from "../../assets/config";
import "../../App.css";
// Correctly importing the Layout
import StudentLayout from "../../components/StudentLayout";

const StudentCourses = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [times, setTimes] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [loading, setLoading] = useState(true);

  const [userLat, setUserLat] = useState(33.6844);
  const [userLng, setUserLng] = useState(73.0479);

  useEffect(() => {
    const init = async () => {
      await fetchProfileLocation();
      await fetchSchedule();
      await fetchSubjects();
      setLoading(false);
    };
    init();
  }, []);

  const fetchProfileLocation = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_STUDENT}/my-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        if (data.latitude != null) setUserLat(data.latitude);
        if (data.longitude != null) setUserLng(data.longitude);
      }
    } catch (err) {
      console.error("Profile Location Fetch Error:", err);
    }
  };

  const fetchSchedule = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_STUDENT}/get-student-schedule`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const formatted = data.data.map((item) => `${item.day}, ${item.time}`);
        const unique = [...new Set(formatted)];
        setTimes(unique);
        if (unique.length > 0) setSelectedTime(unique[0]);
      }
    } catch (err) {
      console.error("Schedule Fetch Error:", err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_STUDENT}/my-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setSubjects(data);
      }
    } catch (err) {
      console.error("Courses Fetch Error:", err);
    }
  };

  const handleFindTutor = (subject) => {
    if (!selectedTime) {
      alert("Please select a day and time first.");
      return;
    }

    const [day, time] = selectedTime.split(", ");
    
    navigate("/student-find-tutor", {
      state: {
        course_id: subject.course_id,
        course_name: subject.course_name,
        day: day,
        time: time,
        userLat,
        userLng,
      },
    });
  };

  return (
    <StudentLayout currentScreen="studentcourses" onNavigate={onNavigate}>
      <div className="courses-container">
        <main className="content-area">
          <section className="selection-section">
            <label className="input-label">Select Day & Time</label>
            
            <div className="selected-display-box">
              {selectedTime || "No time selected"}
            </div>

            <div className="dropdown-container">
              <select 
                value={selectedTime} 
                onChange={(e) => setSelectedTime(e.target.value)}
                className="time-picker"
              >
                {times.length > 0 ? (
                  times.map((item, index) => (
                    <option key={index} value={item}>{item}</option>
                  ))
                ) : (
                  <option>No Schedule Available</option>
                )}
              </select>
              <span className="dropdown-icon">▼</span>
            </div>
          </section>

          {loading ? (
            <div className="loader">Loading courses...</div>
          ) : (
            <div className="courses-grid">
              {subjects.length > 0 ? (
                subjects.map((item) => (
                  <div key={item.course_id} className="course-card">
                    <h3 className="course-title">{item.course_name}</h3>
                    <button 
                      className="find-tutor-btn"
                      onClick={() => handleFindTutor(item)}
                    >
                      Find Tutor
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-data">No courses found. Please add courses first.</p>
              )}
            </div>
          )}
        </main>
      </div>
    </StudentLayout>
  );
};

export default StudentCourses;