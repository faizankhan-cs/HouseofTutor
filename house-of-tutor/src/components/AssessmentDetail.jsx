// [FRIEND-B7] marks, results, corrections, retakes and submissions of one assessment
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";
import download from "./download";
import DataTable from "./DataTable";

function AssessmentDetail({ id, onBack, onEdit }) {
  const [item, setItem] = useState(null);
  const [marks, setMarks] = useState({});
  const [retake, setRetake] = useState(null);

  const load = useCallback(() => {
    api.get(`/assessments/${id}`)
      .then((res) => {
        setItem(res.data);
        setMarks(Object.fromEntries(res.data.students.map((s) => [s.studentId, { marks: s.marks ?? "", isAbsent: s.isAbsent, feedback: s.feedback ?? "" }])));
      })
      .catch((error) => alert(errorText(error, "Failed to load.")));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!item) return <p className="loader">Loading...</p>;

  const run = async (request) => {
    try {
      const res = await request();
      alert(res.data.message);
      load();
      return true;
    } catch (error) {
      alert(errorText(error, "Something went wrong."));
      return false;
    }
  };

  const set = (studentId, key, value) => setMarks({ ...marks, [studentId]: { ...marks[studentId], [key]: value } });
  const number = (v) => (v === "" ? null : Number(v));
  const draft = item.status === "Draft";
  const assignment = item.assessmentType === "Assignment";

  const save = () =>
    run(() => api.put(`/assessments/${id}/marks`, {
      entries: item.students
        .filter((s) => !s.published && (marks[s.studentId].marks !== "" || marks[s.studentId].isAbsent || marks[s.studentId].feedback))
        .map((s) => ({
          studentId: s.studentId,
          marks: marks[s.studentId].isAbsent ? null : number(marks[s.studentId].marks),
          isAbsent: marks[s.studentId].isAbsent,
          feedback: marks[s.studentId].feedback,
        })),
    }));

  const correct = (s) => {
    const reason = window.prompt(`Reason for correcting ${s.name}'s result:`);
    if (!reason) return;
    const m = marks[s.studentId];
    run(() => api.post(`/assessments/${id}/students/${s.studentId}/correct`, {
      marks: m.isAbsent ? null : number(m.marks), isAbsent: m.isAbsent, feedback: m.feedback, reason,
    }));
  };

  const history = async (s) => {
    const res = await api.get(`/assessments/${id}/students/${s.studentId}/history`);
    const value = (absent, v) => (absent ? "Absent" : v ?? "-");
    alert(res.data.map((h) => `${value(h.oldIsAbsent, h.oldMarks)} → ${value(h.newIsAbsent, h.newMarks)}: ${h.reason} (${new Date(h.correctedAt).toLocaleDateString("en-GB")})`).join("\n"));
  };

  const resubmit = (s) => {
    const until = window.prompt("Allow resubmission until (YYYY-MM-DD HH:mm):");
    if (until) run(() => api.post(`/assessments/${id}/students/${s.studentId}/allow-resubmission`, { until: until.trim().replace(" ", "T") }));
  };

  const review = (s) => {
    const m = marks[s.studentId];
    run(() => api.post(`/assessments/${id}/students/${s.studentId}/review`, { marks: number(m.marks), feedback: m.feedback }));
  };

  const createRetake = async () => {
    const done = await run(() => api.post(`/assessments/${id}/retake`, {
      assessmentDate: retake.date, submissionDeadline: retake.deadline || null, studentIds: retake.ids,
    }));
    if (done) setRetake(null);
  };

  return (
    <>
      <div className="tdc-actions" style={{ flexWrap: "wrap", marginBottom: 12 }}>
        <button className="tdc-btn tdc-btn-outline" onClick={onBack}>Back</button>
        {draft && <button className="tdc-btn tdc-btn-outline" onClick={() => onEdit(item)}>Edit</button>}
        {draft && <button className="tdc-btn tdc-btn-primary" onClick={() => run(() => api.post(`/assessments/${id}/publish`))}>Publish</button>}
        {!draft && <button className="tdc-btn tdc-btn-primary" onClick={save}>Save marks</button>}
        {!draft && <button className="tdc-btn tdc-btn-primary" onClick={() => run(() => api.post(`/assessments/${id}/publish-results`, {}))}>Publish saved results</button>}
        {item.status === "Published" && <button className="tdc-btn tdc-btn-outline" onClick={() => run(() => api.post(`/assessments/${id}/close`))}>Close</button>}
        {!draft && <button className="tdc-btn tdc-btn-outline" onClick={() => setRetake({ date: "", deadline: "", ids: [] })}>Retake</button>}
      </div>
      <p><strong>{item.title}</strong> · {item.courseTitle} · {item.assessmentType} · {item.status} · total {item.totalMarks}, pass {item.passingMarks}
        {item.topicNames.length > 0 && ` · ${item.topicNames.join(", ")}`}</p>

      {item.questionFileName && (
        <p>
          Question file:{" "}
          <button className="tdc-btn tdc-btn-outline" onClick={() => download(`/assessments/${id}/question-file`, item.questionFileName)}>{item.questionFileName}</button>
        </p>
      )}

      {retake && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
          Retake date <input type="date" className="tas2-input" value={retake.date} onChange={(e) => setRetake({ ...retake, date: e.target.value })} />
          {assignment && <>Deadline <input type="datetime-local" className="tas2-input" value={retake.deadline} onChange={(e) => setRetake({ ...retake, deadline: e.target.value })} /></>}
          <span className="tas2-muted">tick the students below</span>
          <button className="tdc-btn tdc-btn-primary" disabled={!retake.date || retake.ids.length === 0} onClick={createRetake}>Create retake</button>
          <button className="tdc-btn tdc-btn-outline" onClick={() => setRetake(null)}>Cancel</button>
        </div>
      )}

      <DataTable
        headers={["Student", "Marks", "Absent", "Feedback", "Result", ...(assignment ? ["Submission"] : []), "Actions"]}
        empty="No students."
        rows={item.students.map((s) => [
          <label style={{ display: "flex", gap: 6 }}>
            {retake && (
              <input type="checkbox" checked={retake.ids.includes(s.studentId)}
                onChange={() => setRetake({ ...retake, ids: retake.ids.includes(s.studentId) ? retake.ids.filter((x) => x !== s.studentId) : [...retake.ids, s.studentId] })} />
            )}
            {s.name}
          </label>,
          <input type="number" step="0.01" min="0" className="tas2-input" style={{ width: 90 }} disabled={draft || marks[s.studentId]?.isAbsent}
            value={marks[s.studentId]?.marks ?? ""} onChange={(e) => set(s.studentId, "marks", e.target.value)} />,
          <input type="checkbox" disabled={draft} checked={marks[s.studentId]?.isAbsent ?? false} onChange={(e) => set(s.studentId, "isAbsent", e.target.checked)} />,
          <input className="tas2-input" disabled={draft} value={marks[s.studentId]?.feedback ?? ""} onChange={(e) => set(s.studentId, "feedback", e.target.value)} />,
          s.result ? `${s.result}${s.published ? "" : " (draft)"}` : null,
          ...(assignment ? [
            <div>
              <div>{s.submissionStatus}</div>
              {s.files.filter((f) => f.isCurrent).map((f) => (
                <button key={f.fileId} className="tdc-btn tdc-btn-outline" onClick={() => download(`/academics/files/${f.fileId}`, f.originalName)}>{f.originalName}</button>
              ))}
            </div>,
          ] : []),
          <div className="tdc-actions">
            {s.published && <button className="tdc-btn tdc-btn-outline" onClick={() => correct(s)}>Correct</button>}
            {s.corrections > 0 && <button className="tdc-btn tdc-btn-outline" onClick={() => history(s)}>History</button>}
            {assignment && s.submittedAt && !s.published && <button className="tdc-btn tdc-btn-outline" onClick={() => review(s)}>Review</button>}
            {assignment && !draft && !s.published && <button className="tdc-btn tdc-btn-outline" onClick={() => resubmit(s)}>Resubmission</button>}
          </div>,
        ])}
      />
    </>
  );
}

export default AssessmentDetail;
