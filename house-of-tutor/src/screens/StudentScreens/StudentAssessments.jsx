// [FRIEND-B7] quizzes, tests and assignments given by tutors
import React, { useEffect, useState } from "react";
import StudentLayout from "../../components/StudentLayout";
import api, { errorText } from "../../components/friendApi";
import download from "../../components/download";
import DataTable from "../../components/DataTable";

const date = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "-");

function StudentAssessments({ onNavigate }) {
  const [list, setList] = useState([]);

  const load = () =>
    api.get("/student/assessments")
      .then((res) => setList(res.data))
      .catch((error) => console.error("Assessments error:", error));

  useEffect(() => {
    load();
  }, []);

  const submit = async (item, input) => {
    const files = [...input.files];
    input.value = "";
    if (files.length === 0) return;
    const body = new FormData();
    files.forEach((f) => body.append("files", f));
    try {
      const res = await api.post(`/student/assessments/${item.assessmentId}/submit`, body);
      alert(res.data.message);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to submit."));
    }
  };

  return (
    <StudentLayout currentScreen="studentassessments" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Assessments</h2>
          <p className="tdc-subtitle">Quizzes, tests and assignments with your results</p>
        </div>
      </div>
      <DataTable
        headers={["Title", "Type", "Subject", "Tutor", "Date / deadline", "Result", "Feedback", "Submission"]}
        empty="No assessments yet."
        rows={list.map((a) => [
          <div>
            <span title={[a.description, a.instructions].filter(Boolean).join("\n")}>{a.title}{a.isRetake ? " (retake)" : ""}</span>
            {a.questionFileName && (
              <div>
                <button className="tdc-btn tdc-btn-outline" title="Download the question file" onClick={() => download(`/assessments/${a.assessmentId}/question-file`, a.questionFileName)}>{a.questionFileName}</button>
              </div>
            )}
          </div>,
          a.assessmentType,
          a.courseTitle,
          a.tutorName,
          a.submissionDeadline ? new Date(a.submissionDeadline).toLocaleString("en-GB") : date(a.assessmentDate),
          a.published ? (a.isAbsent ? "Absent" : `${a.marks}/${a.totalMarks} · ${a.result}`) : "Not published",
          a.feedback,
          a.submissionStatus ? (
            <div>
              <div>{a.submissionStatus}</div>
              {a.files.map((f) => (
                <button key={f.fileId} className="tdc-btn tdc-btn-outline" onClick={() => download(`/academics/files/${f.fileId}`, f.originalName)}>{f.originalName}</button>
              ))}
              {a.canSubmit
                ? <input type="file" multiple onChange={(e) => submit(a, e.target)} />
                : <div className="tas2-muted">{a.submitBlockedReason}</div>}
            </div>
          ) : null,
        ])}
      />
    </StudentLayout>
  );
}

export default StudentAssessments;
