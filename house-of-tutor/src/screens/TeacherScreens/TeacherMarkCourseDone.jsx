import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoBookOutline, IoHourglassOutline, IoCheckmarkDoneCircleOutline, IoCheckmarkCircle,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";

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
    if (!await confirmDialog("Are you sure you want to mark this course as completed?")) return;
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

  const inProgressCount = courses.filter((c) => !c.is_completed).length;

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <TeacherLayout currentScreen="teachermarkcoursedone" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Mark Course Done</h2>
          <p className="tdc-subtitle">Mark a student's course as completed once you have finished teaching it</p>
        </div>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoBookOutline />
          <p>Loading courses...</p>
        </div>
      ) : courses.length > 0 ? (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">In Progress</p>
                <p className="tso-stat-value">{inProgressCount}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoCheckmarkDoneCircleOutline /></span>
              <div>
                <p className="tso-stat-label">Completed</p>
                <p className="tso-stat-value">{courses.length - inProgressCount}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoBookOutline /></span>
              <div>
                <p className="tso-stat-label">Total Courses</p>
                <p className="tso-stat-value">{courses.length}</p>
              </div>
            </div>
          </div>

          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Course</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th>Completed On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((item) => {
                  const key = `${item.student_id}-${item.course_id}`;
                  const isCompleted = !!item.is_completed;
                  return (
                    <tr key={key}>
                      <td className="tdc-col-left">
                        <div className="tdc-student">
                          <div className="tdc-avatar">{getInitials(item.student_name)}</div>
                          <span className="tdc-name">{item.student_name}</span>
                        </div>
                      </td>
                      <td className="tdc-strong">{item.course_name}</td>
                      <td>
                        {item.grade
                          ? <span className={`tas2-grade tas2-grade-${item.grade.toLowerCase()}`}>Grade {item.grade}</span>
                          : <span className="tas2-muted">—</span>}
                      </td>
                      <td>
                        <span className={isCompleted ? "tas2-grade tas2-grade-a" : "tas2-grade tas2-grade-c"}>
                          {isCompleted ? "Completed" : "In Progress"}
                        </span>
                      </td>
                      <td className="tdc-nowrap">
                        {item.completed_date ? formatDate(item.completed_date) : <span className="tas2-muted">—</span>}
                      </td>
                      <td className="tdc-nowrap">
                        {isCompleted ? (
                          <span className="tso-done-text"><IoCheckmarkCircle /> Done</span>
                        ) : (
                          <div className="tdc-actions">
                            <button
                              className="tdc-btn tdc-btn-primary"
                              disabled={processingKey === key}
                              onClick={() => markCourseDone(item.student_id, item.course_id)}
                            >
                              <IoCheckmarkCircle /> {processingKey === key ? "Marking..." : "Mark as Done"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="tdc-empty">
          <IoBookOutline />
          <p>No courses to mark as done.</p>
        </div>
      )}
    </TeacherLayout>
  );
}

export default TeacherMarkCourseDone;
