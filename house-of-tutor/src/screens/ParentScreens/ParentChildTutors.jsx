import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function ParentChildTutors({ onNavigate }) {
  const { studentId } = useParams();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutors();
  }, [studentId]);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-tutors/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTutors(response.data || []);
    } catch (error) {
      console.error("Fetch tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentchildtutors" onNavigate={onNavigate}>
      <h2 className="scl-title">Assigned Tutors</h2>

      {loading ? (
        <p className="loader">Loading tutors...</p>
      ) : tutors.length > 0 ? (
        tutors.map((tutor, index) => (
          <div className="scl-card" key={index}>
            <div className="scl-card-accent"></div>
            <div className="scl-card-content">
              <div className="scl-card-top">
                <h3 className="scl-course-title">{tutor.fullName}</h3>
              </div>
              <p className="scl-tutor-name">{tutor.qualification || "Qualified Tutor"}</p>
              <p className="scl-type-text">{tutor.experience} {tutor.experience === 1 ? "Year" : "Years"} experience — {tutor.radius} KM Radius</p>
              <p className="scl-type-text">{tutor.email} — {tutor.phone || "N/A"}</p>
              {tutor.coursesTeaching && tutor.coursesTeaching.length > 0 && (
                <p className="scl-type-text">Courses: {tutor.coursesTeaching.join(", ")}</p>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="no-data">No tutors assigned to this student yet.</p>
      )}
    </ParentLayout>
  );
}

export default ParentChildTutors;
