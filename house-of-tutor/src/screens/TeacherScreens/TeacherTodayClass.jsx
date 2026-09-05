import React from "react";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";

const todayClasses = [
  { time: "8:00 AM-9:00 AM", student: "Faizan", subject: "Math" },
  { time: "10:00 AM-11:00 AM", student: "Mesam", subject: "DSA" },
  { time: "12:00 PM-1:00 PM", student: "Eman", subject: "OOP" },
  { time: "2:00 PM-3:00 PM", student: "Laraib", subject: "Computer Network" },
  { time: "3:00 PM-4:00 PM", student: "Hafsa", subject: "MVC" },
];

function TeacherTodayClass({ onNavigate }) {
  return (
    <TeacherLayout currentScreen="teachertodayclass" onNavigate={onNavigate}>

      <div className="treq-scroll-wrapper">
        {todayClasses.map((cls, index) => (
          <div className="ttc-card" key={index}>
            <p className="ttc-time">{cls.time}</p>
            <p className="ttc-detail">Student: {cls.student}</p>
            <p className="ttc-detail">Subject: {cls.subject}</p>
            <div className="ttc-actions">
              <button className="ttc-btn">Complete</button>
              <button className="ttc-btn">Pre-Schedule</button>
              <button className="ttc-btn">Re-Schedule</button>
              <button className="ttc-btn">Cancel</button>
            </div>
          </div>
        ))}
      </div>

    </TeacherLayout>
  );
}

export default TeacherTodayClass;