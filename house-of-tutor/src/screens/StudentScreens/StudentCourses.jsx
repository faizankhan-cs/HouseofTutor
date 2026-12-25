import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoBookOutline, IoHomeOutline, IoLaptopOutline, IoAdd } from "react-icons/io5";
import { API_STUDENT } from "../../assets/config";
// Correctly importing the Layout
import StudentLayout from "../../components/StudentLayout";

const StudentCourses = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userLat, setUserLat] = useState(33.6844);
  const [userLng, setUserLng] = useState(73.0479);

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

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_STUDENT}/my-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setSubjects(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Courses Fetch Error:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchProfileLocation();
      await fetchSubjects();
      setLoading(false);
    };
    init();
  }, []);

  const handleFindTutor = (subject, teachingMode) => {
    navigate("/student-find-tutor", {
      state: {
        course_id: subject.course_id,
        course_name: subject.course_name,
        plan: {
          type: subject.selected_plan_type,
          weeks: subject.selected_duration_weeks,
          perWeek: subject.selected_classes_per_week,
        },
        teachingMode,
        userLat,
        userLng,
      },
    });
  };

  return (
    <StudentLayout currentScreen="studentcourses" onNavigate={onNavigate}>
      <div className="tas2-header tdc-header-center">
        <div>
          <h2 className="tas2-title">My Courses</h2>
          <p className="tas2-subtitle">Find a tutor for any course you want to learn</p>
          <p className="tas2-subtitle tas2-muted" style={{ fontSize: "13px" }}>
            Visiting tutors come to your location; non-visiting tutors teach online.
          </p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tas2-count">{subjects.length}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tas2-empty">
          <IoBookOutline />
          <p>Loading courses...</p>
        </div>
      ) : subjects.length > 0 ? (
        <div className="tas2-panel tas2-table-scroll">
          <table className="tas2-table">
            <thead>
              <tr>
                <th>#</th>
                <th className="tas2-col-left">Course</th>
                <th>Plan</th>
                <th>Find a Tutor</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((item, index) => (
                <tr key={item.course_id}>
                  <td className="tas2-muted">{index + 1}</td>
                  <td className="tas2-col-left">
                    <div className="tas2-subject">
                      <span className="tas2-subject-icon"><IoBookOutline /></span>
                      <span className="tas2-strong">{item.course_name}</span>
                    </div>
                  </td>
                  <td className="tas2-muted">
                    {item.selected_plan_type
                      ? `${item.selected_plan_type} - ${item.selected_duration_weeks} weeks, ${item.selected_classes_per_week}/week`
                      : "Not set"}
                  </td>
                  <td className="tdc-nowrap">
                    <div className="tdc-actions">
                      <button
                        className="tas2-btn tas2-btn-primary tas2-btn-sm"
                        onClick={() => handleFindTutor(item, "Visiting")}
                      >
                        <IoHomeOutline /> Visiting Tutor
                      </button>
                      <button
                        className="tas2-btn tas2-btn-outline tas2-btn-sm"
                        onClick={() => handleFindTutor(item, "Non-Visiting")}
                      >
                        <IoLaptopOutline /> Non-Visiting Tutor
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tas2-empty">
          <IoBookOutline />
          <p>No courses found. Please add courses first.</p>
          <button className="tas2-btn tas2-btn-primary" onClick={() => onNavigate("student-addsubject")}>
            <IoAdd /> Add Courses
          </button>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentCourses;