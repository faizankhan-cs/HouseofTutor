import React, { useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";

function StudentFeedback({ onNavigate }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [feedback, setFeedback] = useState("");

  return (
    <StudentLayout currentScreen="studentfeedback" onNavigate={onNavigate}>

      <div className="sfb-wrapper">

        {/* Stars */}
        <div className="sfb-stars-row">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={star <= (hovered || rating) ? "sfb-star sfb-star-filled" : "sfb-star sfb-star-empty"}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
            >
              ★
            </span>
          ))}
        </div>

        {/* Feedback Text Area */}
        <textarea
          className="sfb-textarea"
          placeholder="Write Your Feedback (Optional)........."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        {/* Submit Button */}
        <button className="sfb-submit-btn">Submit</button>

      </div>

    </StudentLayout>
  );
}

export default StudentFeedback;