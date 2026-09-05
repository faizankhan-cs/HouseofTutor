import React, { useState } from "react";
import "../../App.css";
import StudentLayout from "../../components/StudentLayout";


const tutors = [
  { name: "Mesam Abbas", subject: "DSA", grade: "A", rating: 4.9 },
  { name: "Maryam Bibi", subject: "OOP", grade: "A", rating: 4.9 },
   { name: "Maryam Bibi", subject: "OOP", grade: "A", rating: 4.9 },
    { name: "Maryam Bibi", subject: "OOP", grade: "A", rating: 4.9 },
  { name: "Faizan Shahid", subject: "Maths", grade: "A", rating: 4.9 },
];

function StudentBooking({ onNavigate }) {
  const [search, setSearch] = useState("");

  const filtered = tutors.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <StudentLayout currentScreen="studentbooking" onNavigate={onNavigate}>

      <h2 className="sbo-title">FIND YOUR TUTOR</h2>

      <div className="sbo-search-box">
        {/* <span className="sbo-search-icon">☰</span> */}
        <input
          type="text"
          className="sbo-search-input"
          placeholder="Search your Tutor Here"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="sbo-search-mag">🔍</span>
      </div>

      <div className="treq-scroll-wrapper">
        {filtered.map((tutor, index) => (
          <div className="sbo-card" key={index}>
            <div className="sbo-card-inner">
              <span className="sbo-check">✔</span>
              <div className="sbo-info">
                <p className="sbo-name">{tutor.name}</p>
                <p className="sbo-detail">Subject: {tutor.subject}</p>
                <p className="sbo-detail">Grade: {tutor.grade}</p>
                <p className="sbo-detail">rating: {tutor.rating} ⭐</p>
                <div className="sbo-actions">
                  <button className="sbo-btn">View Profile</button>
                  <button className="sbo-btn">Request to Book Tutor</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </StudentLayout>
  );
}

export default StudentBooking;