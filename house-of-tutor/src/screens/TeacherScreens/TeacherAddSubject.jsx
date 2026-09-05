import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherAddSubject({ onNavigate }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mySubjects, setMySubjects] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [courseInputs, setCourseInputs] = useState({});

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      onNavigate("");
      return;
    }
    fetchMyCourses();
    fetchAllAvailableCourses();
  }, [token]);

  const fetchMyCourses = async () => {
    try {
      const res = await axios.get(`${API_TUTOR}/my-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMySubjects(res.data);
    } catch (err) {
      console.error("Error fetching my courses", err);
    }
  };

  const fetchAllAvailableCourses = async () => {
    try {
      const res = await axios.get(`${API_TUTOR}/all-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailableCourses(res.data);
    } catch (err) {
      console.error("Error fetching all courses", err);
    }
  };

  const handleAddSubject = async (courseId) => {
    const input = courseInputs[courseId] || {};
    const grade = (input.grade || "").trim().toUpperCase();
    const rate = parseFloat(input.rate);

    if (!["A", "B", "C", "D", "F"].includes(grade)) {
      alert("Please select a grade.");
      return;
    }
    if (isNaN(rate) || rate <= 0) {
      alert("Please enter a valid hourly rate.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_TUTOR}/add-courses`,
        { courses: [{ courseId: courseId, grade: grade, hourlyRate: rate }] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Subject added successfully!");
      fetchMyCourses();
      fetchAllAvailableCourses(); // refresh so the added course drops out of the list
      setDropdownOpen(false);
      setSearchTerm("");
      setCourseInputs({});
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add subject");
    } finally {
      setLoading(false);
    }
  };

  const updateCourseInput = (courseId, field, value) => {
    setCourseInputs((prev) => ({
      ...prev,
      [courseId]: { ...prev[courseId], [field]: value },
    }));
  };

  const filteredCourses = availableCourses.filter(course =>
    course.course_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <TeacherLayout currentScreen="teacher-addsubject" onNavigate={onNavigate}>
      <div className="tas-wrapper">

        <div className="tas-table">
          <div className="tas-table-header">
            <p className="tas-table-title">Subjects You Teach</p>
          </div>
          {mySubjects.length > 0 ? (
            mySubjects.map((subject, index) => (
              <div className="tas-table-row" key={subject.course_id || index}>
                <p className="tas-table-item">
                  {index + 1}. {subject.course_name} — Grade {subject.grade || "N/A"} — Rs. {subject.hourly_rate || 0}/hr
                </p>
              </div>
            ))
          ) : (
            <p className="tas-no-data" style={{padding: '20px', textAlign: 'center'}}>No subjects added yet.</p>
          )}
        </div>

        <div className="tas-plus-row">
          <div
            className="tas-plus-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {dropdownOpen ? "×" : "+"}
          </div>

          {dropdownOpen && (
            <div className="tas-dropdown">
              <div className="tas-dropdown-header">Available Courses</div>

              <input
                type="text"
                placeholder="Search subjects..."
                className="tas-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />

              <div className="tas-dropdown-list">
                {filteredCourses.length > 0 ? (
                  filteredCourses.map((course) => (
                    <div className="tas-dropdown-item" key={course.course_id}>
                      <span>{course.course_name}</span>
                      <input
                        type="number"
                        min="1"
                        placeholder="Rate/hr"
                        className="tas-grade-select"
                        style={{ width: "80px" }}
                        disabled={loading}
                        value={courseInputs[course.course_id]?.rate || ""}
                        onChange={(e) => updateCourseInput(course.course_id, "rate", e.target.value)}
                      />
                      <select
                        className="tas-grade-select"
                        disabled={loading}
                        value={courseInputs[course.course_id]?.grade || ""}
                        onChange={(e) => updateCourseInput(course.course_id, "grade", e.target.value)}
                      >
                        <option value="" disabled>Grade</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="F">F</option>
                      </select>
                      <button
                        className="tas-plus-btn"
                        style={{ width: "auto", height: "auto", padding: "6px 12px", fontSize: "13px", borderRadius: "8px" }}
                        disabled={loading}
                        onClick={() => handleAddSubject(course.course_id)}
                      >
                        Add
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="tas-dropdown-item no-match">No course found</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherAddSubject;