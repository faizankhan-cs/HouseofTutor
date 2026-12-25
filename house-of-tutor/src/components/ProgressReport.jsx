// [FRIEND-B7] one student's academic progress report
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";
import download from "./download";
import DataTable from "./DataTable";
import PerformanceSummary from "./PerformanceSummary"; // [MARYAM-M5]

const pct = (v) => (v == null ? "-" : `${v}%`);

function ProgressReport({ path, pdfPath }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(path)
      .then((res) => setReport(res.data))
      .catch((e) => setError(errorText(e, "Failed to load the report.")));
  }, [path]);

  if (error) return <p className="no-data">{error}</p>;
  if (!report) return <p className="loader">Loading report...</p>;
  const s = report.summary;

  return (
    <>
      <div className="tso-stats pay-stats">
        {[
          ["Overall", pct(s.averagePercentage)],
          ["Passed / Failed / Absent", `${s.passed} / ${s.failed} / ${s.absent}`],
          ["Pending assignments", s.pendingAssignments],
          ["Progress", s.trend.status === "NotEnoughData" ? "Not enough results" : s.trend.status],
        ].map(([label, value]) => (
          <div className="tso-stat" key={label}>
            <div>
              <p className="tso-stat-label">{label}</p>
              <p className="tso-stat-value">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="tdc-btn tdc-btn-outline" onClick={() => download(pdfPath, "progress-report.pdf")}>Download PDF</button>
      <PerformanceSummary studentId={report.studentId} /> {/* [MARYAM-M5] */}
      <DataTable title="Subjects" headers={["Subject", "Average", "Passed", "Failed", "Mid-term", "Final", "Trend"]}
        rows={report.subjects.map((x) => [x.courseTitle, pct(x.average), x.passed, x.failed, pct(x.midTerm), pct(x.final), x.trend.status])} />
      <DataTable title="Topics" headers={["Subject", "Topic", "Average", "Status", "Advice"]}
        rows={report.topics.map((x) => [x.courseTitle, x.topicName, pct(x.average), x.status, x.recommendation])} />
      <DataTable title="Monthly" headers={["Month", "Average", "Assessments", "Passed", "Failed"]}
        rows={report.monthly.map((x) => [x.month, pct(x.average), x.assessments, x.passed, x.failed])} />
      <DataTable title="Results" headers={["Date", "Subject", "Assessment", "Type", "Marks", "Percent", "Feedback"]}
        rows={report.results.map((x) => [x.date, x.courseTitle, x.isRetake ? `${x.title} (retake)` : x.title, x.type,
          x.isAbsent ? "Absent" : `${x.obtainedMarks}/${x.totalMarks}`, pct(x.percentage), x.feedback])} />
    </>
  );
}

export default ProgressReport;
