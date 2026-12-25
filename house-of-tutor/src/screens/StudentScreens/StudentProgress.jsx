// [FRIEND-B7] student's own progress report
import React from "react";
import StudentLayout from "../../components/StudentLayout";
import ProgressReport from "../../components/ProgressReport";

function StudentProgress({ onNavigate }) {
  return (
    <StudentLayout currentScreen="studentprogress" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Progress Report</h2>
          <p className="tdc-subtitle">Your results by subject, topic and month</p>
        </div>
      </div>
      <ProgressReport path="/academics/me" pdfPath="/academics/me/pdf" />
    </StudentLayout>
  );
}

export default StudentProgress;
