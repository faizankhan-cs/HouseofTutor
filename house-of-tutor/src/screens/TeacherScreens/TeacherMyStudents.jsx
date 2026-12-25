import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  IoPeopleOutline, IoHourglassOutline, IoCheckmarkDoneCircleOutline, IoCheckmarkCircle,
  IoStarOutline, IoDocumentTextOutline, IoPersonOutline,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";
import LeaveCourses from "../../components/LeaveCourses"; // [FRIEND-B4]

function TeacherMyStudents({ onNavigate }) {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [contentItem, setContentItem] = useState(null);
  const [contentList, setContentList] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/my-students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Load students error:", error);
    } finally {
      setLoading(false);
    }
  };

  const completeCourse = async (courseId) => {
    if (!await confirmDialog("Are you sure you want to mark this course as completed?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_TUTOR}/complete-course`, { courseId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Course completed successfully");
      loadStudents();
    } catch (error) {
      console.error("Complete course error:", error);
      alert(error.response?.data?.message || "Failed to complete course");
    }
  };

  const openFeedbackModal = (item) => {
    setSelectedStudent(item);
    setRating(5);
    setComment("");
    setFeedbackVisible(true);
  };

  const submitFeedback = async () => {
    if (!selectedStudent) return;
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      await axios.post(`${API_TUTOR}/give-feedback`, {
        studentId: selectedStudent.studentId,
        courseId: selectedStudent.courseId,
        rating: rating,
        comment: comment,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Feedback submitted successfully");
      setFeedbackVisible(false);
      loadStudents();
    } catch (error) {
      console.error("Submit feedback error:", error);
      alert(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const openContentModal = async (item) => {
    setContentItem(item);
    setContentList([]);
    setContentLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_TUTOR}/tutor-course-content/${item.studentId}/${item.courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContentList(response.data?.data || []);
    } catch (error) {
      if (error.response?.status === 403) {
        alert("You don't have an active relationship with this student for this course.");
      } else {
        console.error("Load course content error:", error);
        alert("Failed to load course content.");
      }
      setContentItem(null);
    } finally {
      setContentLoading(false);
    }
  };

  const completedCount = students.filter((s) => s.isCompleted).length;

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <TeacherLayout currentScreen="teachermystudents" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">My Students</h2>
          <p className="tdc-subtitle">Students enrolled in your courses, their progress and shared content</p>
        </div>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>Fetching student list...</p>
        </div>
      ) : students.length > 0 ? (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoPeopleOutline /></span>
              <div>
                <p className="tso-stat-label">Total Enrollments</p>
                <p className="tso-stat-value">{students.length}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">Active</p>
                <p className="tso-stat-value">{students.length - completedCount}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoCheckmarkDoneCircleOutline /></span>
              <div>
                <p className="tso-stat-label">Completed</p>
                <p className="tso-stat-value">{completedCount}</p>
              </div>
            </div>
          </div>

          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Feedback</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((item, index) => (
                  <tr key={`${item.studentId}-${item.courseId}-${index}`}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(item.studentName)}</div>
                        <span className="tdc-name">{item.studentName}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{item.courseName}</td>
                    <td>
                      <span className={item.isCompleted ? "tas2-grade tas2-grade-a" : "tas2-grade tas2-grade-b"}>
                        {item.isCompleted ? "Completed" : "Active"}
                      </span>
                    </td>
                    <td>
                      {!item.isCompleted ? (
                        <span className="tas2-muted">—</span>
                      ) : item.feedbackGiven ? (
                        <span className="tso-done-text"><IoCheckmarkCircle /> Submitted</span>
                      ) : (
                        <button className="tdc-btn tdc-btn-outline tso-toggle" onClick={() => openFeedbackModal(item)}>
                          <IoStarOutline /> Give Feedback
                        </button>
                      )}
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-actions">
                        {!item.isCompleted && (
                          <button className="tdc-btn tdc-btn-primary" onClick={() => completeCourse(item.courseId)}>
                            <IoCheckmarkCircle /> Mark as Completed
                          </button>
                        )}
                        {/* [TASK-17] profile page holds attendance, quizzes and assignments */}
                        <button className="tdc-btn tdc-btn-outline" onClick={() => navigate(`/teacher-student-profile/${item.studentId}`)}>
                          <IoPersonOutline /> Profile &amp; Marks
                        </button>
                        <button className="tdc-btn tdc-btn-outline" onClick={() => openContentModal(item)}>
                          <IoDocumentTextOutline /> View Content
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>When students enroll in your courses, they will appear here.</p>
        </div>
      )}

      {feedbackVisible && (
        <div className="custom-modal-overlay" onClick={() => !submitting && setFeedbackVisible(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Student Feedback</h3>
            <p className="scl-modal-subtitle">{selectedStudent?.studentName} — {selectedStudent?.courseName}</p>

            <label className="td-modal-label">Rating Score</label>
            <div className="star-rating-row">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= rating ? "star-icon star-icon-filled" : "star-icon"}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>

            <label className="td-modal-label">Feedback Comments</label>
            <textarea
              className="td-modal-input"
              rows={4}
              placeholder="Share performance insights, progress notes, or recommendations..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={submitFeedback} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
              <button className="td-cancel-btn" onClick={() => setFeedbackVisible(false)} disabled={submitting}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {contentItem && (
        <div className="custom-modal-overlay" onClick={() => setContentItem(null)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Course Content</h3>
            <p className="scl-modal-subtitle">{contentItem.studentName} — {contentItem.courseName}</p>

            {contentLoading ? (
              <p className="no-data">Loading...</p>
            ) : contentList.length > 0 ? (
              <div className="content-modal-list">
                {contentList.map((item) => (
                  <div className="content-list-item" key={item.content_id}>
                    <p className="content-list-item-title">{item.title}</p>
                    {item.description && <p className="content-item-meta">{item.description}</p>}
                    <p className="content-item-meta">
                      {item.file_name} — {new Date(item.uploaded_date).toLocaleDateString()}
                    </p>
                    <a
                      className="content-item-link"
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open / Download
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No content shared by this student yet.</p>
            )}

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={() => setContentItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
      <LeaveCourses role="tutor" />
    </TeacherLayout>
  );
}

export default TeacherMyStudents;
