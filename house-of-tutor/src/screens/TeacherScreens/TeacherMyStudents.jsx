import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherMyStudents({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
    if (!window.confirm("Are you sure you want to mark this course as completed?")) return;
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

  return (
    <TeacherLayout currentScreen="teachermystudents" onNavigate={onNavigate}>
      <h2 className="scl-title">My Students</h2>

      {loading ? (
        <p className="loader">Fetching student list...</p>
      ) : students.length > 0 ? (
        students.map((item, index) => (
          <div className="scl-card" key={`${item.studentId}-${item.courseId}-${index}`}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.studentName}</h3>
              </div>
              <p className="scl-tutor-name">Course: {item.courseName}</p>

              {item.isCompleted ? (
                <div className="scl-actions">
                  <span className="scl-status scl-status-accepted">Course Completed</span>
                  {!item.feedbackGiven ? (
                    <button className="scl-action-btn" onClick={() => openFeedbackModal(item)}>
                      Give Feedback
                    </button>
                  ) : (
                    <span className="scl-status scl-status-accepted">Feedback Submitted</span>
                  )}
                </div>
              ) : (
                <div className="scl-actions">
                  <button className="scl-action-btn" onClick={() => completeCourse(item.courseId)}>
                    Mark as Completed
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">When students enroll in your courses, they will appear here.</p>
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
    </TeacherLayout>
  );
}

export default TeacherMyStudents;
