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

  const handleAddSubject = async (courseId, grade) => {
    setLoading(true);
    try {
      await axios.post(
        `${API_TUTOR}/add-courses`,
        { Courses: [{ CourseId: courseId, Grade: grade }] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Subject added successfully!");
      fetchMyCourses();
      fetchAllAvailableCourses(); // refresh so the added course drops out of the list
      setDropdownOpen(false);
      setSearchTerm("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add subject");
    } finally {
      setLoading(false);
    }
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
                <p className="tas-table-item">{index + 1}. {subject.course_name}</p>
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
                      <select
                        className="tas-grade-select"
                        defaultValue=""
                        disabled={loading}
                        onChange={(e) => {
                          const grade = e.target.value;
                          if (grade) handleAddSubject(course.course_id, grade);
                        }}
                      >
                        <option value="" disabled>Grade</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="F">F</option>
                      </select>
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