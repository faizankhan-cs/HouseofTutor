import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { IoBookOutline, IoChevronForward } from "react-icons/io5";
import ChildLayout from "../../components/ChildLayout";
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

  const openClasses = (course) => {
    navigate(`/parent-child-classes/${studentId}/${course.courseId}`, { state: { courseTitle: course.courseTitle } });
  };

  return (
    <ChildLayout studentId={studentId} currentScreen="childcourses" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Enrolled Courses</h2>
          <p className="tdc-subtitle">Courses your child is learning — open one to see its classes</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {courses.length} {courses.length === 1 ? "course" : "courses"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoBookOutline />
          <p>Loading courses...</p>
        </div>
      ) : courses.length > 0 ? (
        <div className="tas2-panel tas2-table-scroll">
          <table className="tas2-table tsf-table">
            <thead>
              <tr>
                <th>#</th>
                <th className="tas2-col-left">Course</th>
                <th>Classes</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course, index) => (
                <tr key={course.courseId}>
                  <td className="tas2-muted">{index + 1}</td>
                  <td className="tas2-col-left">
                    <div className="tas2-subject">
                      <span className="tas2-subject-icon"><IoBookOutline /></span>
                      <span className="tas2-strong">{course.courseTitle}</span>
                    </div>
                  </td>
                  <td>
                    <button className="tas2-btn tas2-btn-primary tas2-btn-sm" onClick={() => openClasses(course)}>
                      View Classes <IoChevronForward />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoBookOutline />
          <p>There are no active course enrollments registered for this student.</p>
        </div>
      )}
    </ChildLayout>
  );
}

export default ParentChildCourses;
