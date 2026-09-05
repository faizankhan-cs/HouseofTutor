import React from "react";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
const feedbacks = [
  {
    name: "Mesam",
    subject: "OOP",
    date: "JAN 20,2025",
    rating: 4,
    review: "The teacher explained every concept very clearly and was very cooperative during the session.",
    timeSlot: "8:00AM - 9:00AM",
    emoji: "👦",
  },
  {
    name: "Usman",
    subject: "DSA",
    date: "JAN 20,2025",
    rating: 2,
    review: "Excellent tutor! Always prepared and makes learning fun.",
    timeSlot: "8:00AM - 9:00AM",
    emoji: "👨",
  },
  {
    name: "Usaid",
    subject: "AA",
    date: "JAN 20,2025",
    rating: 3,
    review: "Good explanations, but sometimes moves a bit fast.",
    timeSlot: "8:00AM - 9:00AM",
    emoji: "👦",
  },
];

function TeacherFeedback({ onNavigate }) {
  return (
    <TeacherLayout currentScreen="teacherfeedback" onNavigate={onNavigate}>

      <div className="treq-scroll-wrapper">
        {feedbacks.map((fb, index) => (
          <div className="tfb-card" key={index}>

            <div className="tfb-top">
              <span className="tfb-emoji">{fb.emoji}</span>
              <div className="tfb-info">
                <div className="tfb-name-row">
                  <p className="tfb-name">{fb.name}</p>
                  <p className="tfb-date">{fb.date}</p>
                </div>
                <p className="tfb-subject">{fb.subject}</p>
                <p className="tfb-rating">Rating: {"⭐".repeat(fb.rating)}</p>
              </div>
            </div>

            <p className="tfb-review">{fb.review}</p>
            <p className="tfb-timeslot">Time Slot: {fb.timeSlot}</p>

          </div>
        ))}
      </div>

    </TeacherLayout>
  );
}

export default TeacherFeedback;