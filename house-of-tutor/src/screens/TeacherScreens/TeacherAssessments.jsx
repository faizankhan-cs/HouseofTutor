// [FRIEND-B7] tutor's assessments, class overview and student reports
import React, { useCallback, useEffect, useState } from "react";
import TeacherLayout from "../../components/TeacherLayout";
import api, { errorText } from "../../components/friendApi";
import DataTable from "../../components/DataTable";
import AssessmentForm from "../../components/AssessmentForm";
import AssessmentDetail from "../../components/AssessmentDetail";
import ProgressReport from "../../components/ProgressReport";

function TeacherAssessments({ onNavigate }) {
  const [list, setList] = useState([]);
  const [options, setOptions] = useState([]);
  const [overview, setOverview] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState(null); // { draft } while the form is open
  const [version, setVersion] = useState(0);

  const load = useCallback(() => {
    Promise.all([api.get("/assessments"), api.get("/assessments/options"), api.get("/academics/tutor/overview")])
      .then(([a, b, c]) => {
        setList(a.data);
        setOptions(b.data);
        setOverview(c.data);
      })
      .catch((error) => console.error("Assessments error:", errorText(error, error.message)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const back = () => {
    setOpenId(null);
    setStudent(null);
    load();
  };

  return (
    <TeacherLayout currentScreen="teacherassessments" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Assessments</h2>
          <p className="tdc-subtitle">Quizzes, tests and assignments, marks and progress</p>
        </div>
      </div>

      {openId ? (
        <AssessmentDetail key={`${openId}-${version}`} id={openId} onBack={back} onEdit={(draft) => setForm({ draft })} />
      ) : student ? (
        <>
          <button className="tdc-btn tdc-btn-outline" onClick={back}>Back</button>
          <h3 className="tsp-section">{student.name}</h3>
          <ProgressReport path={`/academics/tutor/students/${student.studentId}`} pdfPath={`/academics/tutor/students/${student.studentId}/pdf`} />
        </>
      ) : (
        <>
          <button className="tdc-btn tdc-btn-primary" disabled={options.length === 0} onClick={() => setForm({})}>New assessment</button>
          <DataTable headers={["Title", "Type", "Subject", "Date", "Status", "Results published", ""]}
            empty="No assessments yet."
            rows={list.map((a) => [a.title + (a.retakeOfAssessmentId ? " (retake)" : ""), a.assessmentType, a.courseTitle, a.assessmentDate, a.status,
              `${a.publishedCount}/${a.studentCount}`,
              <button className="tdc-btn tdc-btn-outline" onClick={() => setOpenId(a.assessmentId)}>Open</button>])} />
          {overview && (
            <>
              <DataTable title="My students" headers={["Student", "Average", "Assessments", "Trend", ""]}
                rows={overview.students.map((s) => [s.name, s.average == null ? null : `${s.average}%`, s.assessments, s.trend,
                  <button className="tdc-btn tdc-btn-outline" onClick={() => setStudent(s)}>Report</button>])} />
              <DataTable title="Topics" headers={["Subject", "Topic", "Average", "Status", "Weak students", "Taught", "Revise"]}
                rows={overview.topics.map((t) => [t.courseTitle, t.topicName, `${t.average}%`, t.status, t.weakStudents,
                  t.completed ? "Yes" : "No", t.needsRevision ? "Yes" : "No"])} />
            </>
          )}
        </>
      )}

      {form && (
        <AssessmentForm options={options} draft={form.draft} onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            setVersion((v) => v + 1);
            load();
          }} />
      )}
    </TeacherLayout>
  );
}

export default TeacherAssessments;
