import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildCourses({ onNavigate }) {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, [studentId]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-courses/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data || []);
    } catch (error) {
      console.error("Fetch courses error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentchildcourses" onNavigate={onNavigate}>
      <h2 className="scl-title">Enrolled Courses</h2>

      {loading ? (
        <p className="loader">Loading courses...</p>
      ) : courses.length > 0 ? (
        courses.map((course, index) => (
          <div
            className="scl-card"
            key={course.courseId}
            style={{ cursor: "pointer" }}
            onClick={() => navigate(`/parent-child-classes/${studentId}/${course.courseId}`, { state: { courseTitle: course.courseTitle } })}
          >
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">Course #{index + 1}: {course.courseTitle}</h3>
              </div>
              <p className="scl-type-text">View Enrolled Classes →</p>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">There are no active course enrollments registered for this student.</p>
      )}
    </ParentLayout>
  );
}

export default ParentChildCourses;
