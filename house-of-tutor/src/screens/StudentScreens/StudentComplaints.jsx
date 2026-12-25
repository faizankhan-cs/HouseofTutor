// [TASK-21: Complaints] NEW SCREEN - student
import React from "react";
import StudentLayout from "../../components/StudentLayout";
import MyComplaints from "../../components/MyComplaints";

function StudentComplaints({ onNavigate }) {
  return (
    <StudentLayout currentScreen="studentcomplaints" onNavigate={onNavigate}>
      <MyComplaints />
    </StudentLayout>
  );
}

export default StudentComplaints;
