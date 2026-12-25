import React, { useEffect, useState } from "react";
import {
  IoSchoolOutline, IoHourglassOutline, IoCheckmarkDoneCircleOutline, IoCheckmarkCircle,
  IoStarOutline, IoCreateOutline,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";
import LeaveCourses from "../../components/LeaveCourses"; // [FRIEND-B4]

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

  const completedCount = tutors.filter((t) => t.isCompleted).length;

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  // Grades are free text (e.g. "A", "B+", "92%"); colour by leading letter when there is one.
  const gradeClass = (g) => {
    const first = (g || "").trim().charAt(0).toLowerCase();
    return ["a", "b", "c", "d", "f"].includes(first) ? `tas2-grade-${first}` : "";
  };

  return (
    <StudentLayout currentScreen="mytutor" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">My Tutors</h2>
          <p className="tdc-subtitle">Tutors teaching your courses, your grades and feedback</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {tutors.length} {tutors.length === 1 ? "tutor" : "tutors"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoSchoolOutline />
          <p>Loading your tutors...</p>
        </div>
      ) : tutors.length > 0 ? (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoSchoolOutline /></span>
              <div>
                <p className="tso-stat-label">Total Courses</p>
                <p className="tso-stat-value">{tutors.length}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">In Progress</p>
                <p className="tso-stat-value">{tutors.length - completedCount}</p>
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
            <table className="tdc-table tsf-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Tutor</th>
                  <th>Course</th>
                  <th>My Grade</th>
                  <th>Status</th>
                  <th>Feedback</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tutors.map((item, index) => (
                  <tr key={`${item.tutorId}-${item.courseId}-${index}`}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(item.tutorName)}</div>
                        <span className="tdc-name">{item.tutorName}</span>
                      </div>
                    </td>
                    <td className="tdc-strong">{item.courseName}</td>
                    <td>
                      {item.grade
                        ? <span className={`tas2-grade ${gradeClass(item.grade)}`}>{item.grade}</span>
                        : <span className="tas2-muted">—</span>}
                    </td>
                    <td>
                      <span className={item.isCompleted ? "tas2-grade tas2-grade-a" : "tas2-grade tas2-grade-b"}>
                        {item.isCompleted ? "Completed" : "In Progress"}
                      </span>
                    </td>
                    <td className="tdc-nowrap">
                      {!item.isCompleted ? (
                        <span className="tas2-muted">After completion</span>
                      ) : item.feedbackGiven ? (
                        <span className="tso-done-text"><IoCheckmarkCircle /> Given</span>
                      ) : (
                        <div className="tdc-actions">
                          <button className="tdc-btn tdc-btn-outline" onClick={() => openFeedbackModal(item)}>
                            <IoStarOutline /> Give Feedback
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-actions">
                        <button className="tdc-btn tdc-btn-primary" onClick={() => openGradeModal(item)}>
                          <IoCreateOutline /> {item.grade ? "Update Grade" : "Add Grade"}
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
          <IoSchoolOutline />
          <p>No tutors found. Enroll in a course and get a class accepted first.</p>
        </div>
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
      <LeaveCourses role="student" />
    </StudentLayout>
  );
}

export default MyTutor;
