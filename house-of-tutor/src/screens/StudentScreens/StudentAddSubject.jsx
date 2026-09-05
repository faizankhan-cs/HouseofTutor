import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentAddCourses({ onNavigate }) {
  const [myCourses, setMyCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");

  useEffect(() => {
    const userDataStr = localStorage.getItem("userData");
    if (userDataStr) {
      const userData = JSON.parse(userDataStr);
      setStudentName(userData.fullName || "User");
    }
    fetchMyCourses();
    fetchAllAvailableCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/my-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data) setMyCourses(res.data);
    } catch (e) {
      console.error("Fetch Error:", e);
    }
  };

  const fetchAllAvailableCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/all-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data) setAvailableCourses(res.data);
    } catch (e) {
      console.error("Fetch All Error:", e);
    }
  };

  const handleAddCourse = async (courseId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("No token found. Please login again.");
      return;
    }

    setLoading(true);
    try {
      // Backend identifies the student from the JWT itself —
      // it only needs courseIds, nothing else.
      const payload = {
        courseIds: [parseInt(courseId)],
      };

      const response = await axios.post(
        `${API_STUDENT}/add-courses`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200 || response.status === 201) {
        alert("Course added successfully!");
        setShowModal(false);
        fetchMyCourses();
        fetchAllAvailableCourses(); // refresh so the added course drops out of the list
      }
    } catch (e) {
      console.error("Add Course Error:", e.response?.data);
      alert(e.response?.data?.message || "Failed to add course. Check Console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudentLayout currentScreen="student-addsubject" onNavigate={onNavigate}>
      <div className="course-container">
        <h2 className="admin-welcome" style={{alignSelf: 'flex-start', color: '#333'}}>
          Welcome : {studentName}
        </h2>

        <div className="subject-card">
          <div className="subject-card-header" style={{backgroundColor: '#008080'}}>
            <h3>Courses You Are Learning</h3>
          </div>
          <div className="subject-card-body">
            {myCourses.length > 0 ? (
              <ul className="course-list">
                {myCourses.map((course, index) => (
                  <li key={index} className="course-item">
                    {index + 1}. {course.courseName || course.course_name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-data-text">No courses added yet.</p>
            )}
          </div>
        </div>

        <button className="floating-add-btn" onClick={() => setShowModal(true)}>+</button>

        {showModal && (
          <div className="custom-modal-overlay">
            <div className="custom-modal">
              <div className="modal-header">
                <h4>Select a Course to Add</h4>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              <div className="modal-body">
                {availableCourses.map((course) => (
                  <div
                    key={course.courseId || course.course_id}
                    className="available-course-item"
                    onClick={() => handleAddCourse(course.courseId || course.course_id)}
                  >
                    <span>{course.courseName || course.course_name}</span>
                    <button className="mini-add-btn" disabled={loading}>
                      {loading ? "..." : "+"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export default StudentAddCourses;