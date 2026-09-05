import React, { useEffect, useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function MyTutor({ onNavigate }) {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [gradeVisible, setGradeVisible] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [grade, setGrade] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  useEffect(() => {
    loadTutors();
  }, []);

  const loadTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/my-tutors`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setTutors(Array.isArray(data) ? data : []);
      } else {
        alert(data.message || "Failed to load tutors");
      }
    } catch (error) {
      console.error("Load tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const openFeedbackModal = (item) => {
    setSelectedTutor(item);
    setRating(5);
    setComment("");
    setFeedbackVisible(true);
  };

  const submitFeedback = async () => {
    if (!selectedTutor) return;
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/give-feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tutorId: selectedTutor.tutorId,
          courseId: selectedTutor.courseId,
          rating: rating,
          comment: comment,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert("Feedback submitted successfully");
        setFeedbackVisible(false);
        loadTutors();
      } else {
        alert(data.message || "Failed to submit feedback");
      }
    } catch (error) {
      console.error("Submit feedback error:", error);
      alert("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const openGradeModal = (item) => {
    setSelectedCourse(item);
    setGrade(item.grade || "");
    setGradeVisible(true);
  };

  const submitGrade = async () => {
    if (!selectedCourse) return;
    if (!grade.trim()) {
      alert("Please enter a grade");
      return;
    }
    try {
      setSavingGrade(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/save-grade`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: selectedCourse.courseId,
          grade: grade.trim(),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert("Grade saved successfully");
        setGradeVisible(false);
        loadTutors();
      } else {
        alert(data.message || "Failed to save grade");
      }
    } catch (error) {
      console.error("Save grade error:", error);
      alert("Network error");
    } finally {
      setSavingGrade(false);
    }
  };

  return (
    <StudentLayout currentScreen="mytutor" onNavigate={onNavigate}>
      <h2 className="scl-title">My Tutors</h2>

      {loading ? (
        <p className="loader">Loading your tutors...</p>
      ) : tutors.length > 0 ? (
        tutors.map((item, index) => (
          <div className="scl-card" key={`${item.tutorId}-${item.courseId}-${index}`}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{item.courseName}</h3>
                {item.grade && (
                  <span className="scl-status scl-status-accepted">{item.grade}</span>
                )}
              </div>

              <p className="scl-tutor-name">Tutor: {item.tutorName}</p>

              <p className="scl-type-text">
                {item.isCompleted ? "Course Completed" : "In Progress"}
              </p>

              <div className="scl-actions">
                <button className="scl-action-btn" onClick={() => openGradeModal(item)}>
                  {item.grade ? "Update Grade" : "Add Grade"}
                </button>
                {item.isCompleted && (
                  !item.feedbackGiven ? (
                    <button className="scl-action-btn" onClick={() => openFeedbackModal(item)}>
                      Give Feedback
                    </button>
                  ) : (
                    <span className="scl-status scl-status-accepted">Feedback Given</span>
                  )
                )}
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No tutors found. Enroll in a course and get a class accepted first.</p>
      )}

      {feedbackVisible && (
        <div className="custom-modal-overlay" onClick={() => !submitting && setFeedbackVisible(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Tutor Feedback</h3>
            <p className="scl-modal-subtitle">{selectedTutor?.tutorName}</p>

            <label className="td-modal-label">Rating</label>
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

            <label className="td-modal-label">Your Feedback</label>
            <textarea
              className="td-modal-input"
              rows={4}
              placeholder="How was your experience learning with this tutor?"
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

      {gradeVisible && (
        <div className="custom-modal-overlay" onClick={() => !savingGrade && setGradeVisible(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Grade Record</h3>
            <p className="scl-modal-subtitle">{selectedCourse?.courseName}</p>

            <label className="td-modal-label">Enter Final or Current Grade</label>
            <input
              type="text"
              className="td-modal-input"
              placeholder="e.g. A, B+, 92%"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={submitGrade} disabled={savingGrade}>
                {savingGrade ? "Saving..." : "Save Grade"}
              </button>
              <button className="td-cancel-btn" onClick={() => setGradeVisible(false)} disabled={savingGrade}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}

export default MyTutor;
