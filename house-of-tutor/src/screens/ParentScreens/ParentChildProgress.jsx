// [FRIEND-B7] a child's progress report
import React from "react";
import { useParams } from "react-router-dom";
import ChildLayout from "../../components/ChildLayout";
import ProgressReport from "../../components/ProgressReport";

function ParentChildProgress({ onNavigate }) {
  const { studentId } = useParams();
  return (
    <ChildLayout studentId={studentId} currentScreen="childprogress" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Progress Report</h2>
          <p className="tdc-subtitle">Results by subject, topic and month</p>
        </div>
      </div>
      <ProgressReport key={studentId} path={`/academics/parent/children/${studentId}`} pdfPath={`/academics/parent/children/${studentId}/pdf`} />
    </ChildLayout>
  );
}

export default ParentChildProgress;
