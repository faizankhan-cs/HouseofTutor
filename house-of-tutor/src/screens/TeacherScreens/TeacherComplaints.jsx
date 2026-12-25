// Complaints - tutor
import React from "react";
import TeacherLayout from "../../components/TeacherLayout";
import MyComplaints from "../../components/MyComplaints";

function TeacherComplaints({ onNavigate }) {
  return (
    <TeacherLayout currentScreen="teachercomplaints" onNavigate={onNavigate}>
      <MyComplaints />
    </TeacherLayout>
  );
}

export default TeacherComplaints;
