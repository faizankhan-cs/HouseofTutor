import React from "react";
import "../../App.css";
import AdminLayout from "../../components/AdminLayout";

const feedbacks = [
  {
    student: "Faizan Shahid",
    tutor: "Ali",
    review: "Tutor Ali explains concepts in a very clear and simple way. I was struggling with mathematics before, but after his sessions, I understand topics much better. He is patient and very supportive. I truly appreciate his teaching style.",
    rating: 4,
    score: 4.9,
  },
  {
    student: "Mesam Abbas",
    tutor: "Muneeb",
    review: "Tutor Ali explains concepts in a very clear and simple way. I was struggling with mathematics before, but after his sessions, I understand topics much better. He is patient and very supportive. I truly appreciate his teaching style.",
    rating: 4,
    score: 4.9,
  },
  {
    student: "Maryam Bibi",
    tutor: "Eman",
    review: "Tutor Ali explains concepts in a very clear and simple way. I was struggling with mathematics before, but after his sessions, I understand topics much better. He is patient and very supportive. I truly appreciate his teaching style.",
    rating: 4,
    score: 4.9,
  },
];

function AdminFeedback({ onNavigate }) {
  return (
    <AdminLayout currentScreen="adminfeedback" onNavigate={onNavigate}>

      {feedbacks.map((fb, index) => (
        <div className="afb-card" key={index}>
          <div className="afb-top">
            <div className="afb-info">
              <p className="afb-student">{fb.student}</p>
              <p className="afb-tutor">Tutor: {fb.tutor}</p>
              <p className="afb-review">{fb.review}</p>
            </div>
            <div className="afb-right">
              <button className="afb-delete-btn">Delete</button>
              <div className="afb-stars">{"⭐".repeat(fb.rating)}</div>
              <p className="afb-score">{fb.score}</p>
            </div>
          </div>
        </div>
      ))}

    </AdminLayout>
  );
}

export default AdminFeedback;