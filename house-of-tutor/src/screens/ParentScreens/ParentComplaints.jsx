// [TASK-21: Complaints] NEW SCREEN - parent
import React from "react";
import ParentLayout from "../../components/ParentLayout";
import MyComplaints from "../../components/MyComplaints";

function ParentComplaints({ onNavigate }) {
  return (
    <ParentLayout currentScreen="parentcomplaints" onNavigate={onNavigate}>
      <MyComplaints parent />
    </ParentLayout>
  );
}

export default ParentComplaints;
