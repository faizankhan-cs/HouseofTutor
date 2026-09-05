import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherAllClasses({ onNavigate }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAcceptedClasses = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_TUTOR}/all-classes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setClasses(response.data?.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching classes:", error);
        setLoading(false);
      }
    };

    fetchAcceptedClasses();
  }, []);

  return (
    <TeacherLayout currentScreen="teacherallclasses" onNavigate={onNavigate}>
      <div className="treq-scroll-wrapper">
        <h2 className="tpr-title" style={{textAlign: 'center', margin: '15px 0'}}>My Scheduled Classes</h2>
        
        {loading ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>Loading classes...</p>
        ) : classes.length === 0 ? (
          <p className="tpr-value" style={{textAlign: 'center'}}>No scheduled classes found.</p>
        ) : (
          classes.map((cls, index) => (
            <div className="ttc-card" key={cls.request_id || index}>
              <p className="ttc-time">
                {cls.class_date ? new Date(cls.class_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : "N/A"} | {cls.time || "No Time Set"}
              </p>
              <p className="ttc-detail">Student: {cls.student_name}</p>
              <p className="ttc-detail">Subject: {cls.course_name}</p>
              
              <div className="ttc-actions">
                {/* Sirf Complete aur Cancel buttons reh gaye hain */}
                <button className="ttc-btn">Complete</button>
                <button className="ttc-btn" style={{backgroundColor: '#e74c3c'}}>Cancel</button>
              </div>
            </div>
          ))
        )}
      </div>
    </TeacherLayout>
  );
}

export default TeacherAllClasses;