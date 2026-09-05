import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherMarkCourseDone({ onNavigate }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingKey, setProcessingKey] = useState(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/my-courses-for-mark-as-done`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = Array.isArray(response.data) ? response.data : [];
      const unique = Array.from(
        new Map(data.map((item) => [`${item.student_id}-${item.course_id}`, item])).values()
      );
      setCourses(unique);
    } catch (error) {
      console.error("Load courses error:", error);
    } finally {
      setLoading(false);
    }
  };

  const markCourseDone = async (studentId, courseId) => {
    if (!window.confirm("Are you sure you want to mark this course as completed?")) return;
    const key = `${studentId}-${courseId}`;
    try {
      setProcessingKey(key);
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_TUTOR}/mark-course-done`, { studentId, courseId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Course marked as completed successfully");
      loadCourses();
    } catch (error) {
      console.error("Mark course done error:", error);
      alert(error.response?.data?.message || "Failed to mark course completed");
    } finally {
      setProcessingKey(null);
    }
  };

  return (
    <TeacherLayout currentScreen="teachermarkcoursedone" onNavigate={onNavigate}>
      <h2 className="scl-title">Mark Course Done</h2>

      {loading ? (
        <p className="loader">Loading courses...</p>
      ) : courses.length > 0 ? (
        courses.map((item) => {
          const key = `${item.student_id}-${item.course_id}`;
          const isCompleted = !!item.is_completed;
          return (
            <div className="scl-card" key={key}>
              <div className="scl-card-accent"></div>
              <div className="scl-card-content">
                <div className="scl-card-top">
                  <h3 className="scl-course-title">{item.course_name}</h3>
                  <span className={isCompleted ? "scl-status scl-status-accepted" : "scl-status scl-status-pending"}>
                    {isCompleted ? "Completed" : "In Progress"}
                  </span>
                </div>
                <p className="scl-tutor-name">Student: {item.student_name}</p>
                {item.grade && <p className="scl-type-text">Grade: {item.grade}</p>}
                {item.completed_date && <p className="scl-type-text">Done: {item.completed_date}</p>}

                {!isCompleted && (
                  <div className="scl-actions">
                    <button
                      className="scl-action-btn"
                      disabled={processingKey === key}
                      onClick={() => markCourseDone(item.student_id, item.course_id)}
                    >
                      {processingKey === key ? "Marking..." : "Mark as Done"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <p className="no-data">No courses to mark as done.</p>
      )}
    </TeacherLayout>
  );
}

export default TeacherMarkCourseDone;
