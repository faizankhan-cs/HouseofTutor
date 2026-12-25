// [FRIEND-B7] platform academic report and settings
import React, { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api, { errorText } from "../../components/friendApi";
import download from "../../components/download";
import DataTable from "../../components/DataTable";
import ProgressReport from "../../components/ProgressReport";

const pct = (v) => (v == null ? "-" : `${v}%`);

function AdminAcademics({ onNavigate }) {
  const [data, setData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [student, setStudent] = useState(null);

  const load = useCallback(() => {
    Promise.all([api.get("/admin/academics/overview"), api.get("/admin/academics/settings")])
      .then(([a, b]) => {
        setData(a.data);
        setSettings(b.data);
      })
      .catch((error) => console.error("Academics error:", error));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    try {
      const res = await api.put("/admin/academics/settings", settings);
      alert(res.data.message);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to save the settings."));
    }
  };

  const number = (key, label) => (
    <label>
      {label} <input type="number" className="tas2-input" style={{ width: 80 }} value={settings[key]}
        onChange={(e) => setSettings({ ...settings, [key]: e.target.value === "" ? "" : Number(e.target.value) })} />
    </label>
  );

  return (
    <AdminLayout currentScreen="adminacademics" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Academic Reports</h2>
          <p className="tdc-subtitle">Assessments and performance across the platform</p>
        </div>
      </div>

      {student ? (
        <>
          <button className="tdc-btn tdc-btn-outline" onClick={() => setStudent(null)}>Back</button>
          <h3 className="tsp-section">{student.name}</h3>
          <ProgressReport path={`/admin/academics/students/${student.studentId}`} pdfPath={`/admin/academics/students/${student.studentId}/pdf`} />
        </>
      ) : data && settings && (
        <>
          <div className="tso-stats pay-stats">
            {[["Assessments", data.totals.assessments], ["Published results", data.totals.publishedResults],
              ["Pending results", data.totals.pendingResults], ["Average", pct(data.totals.averagePercentage)],
              ["Pass rate", pct(data.totals.passRate)]].map(([label, value]) => (
              <div className="tso-stat" key={label}>
                <div>
                  <p className="tso-stat-label">{label}</p>
                  <p className="tso-stat-value">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
            {number("weakThreshold", "Weak below %")}
            {number("strongThreshold", "Strong from %")}
            {number("trendMargin", "Trend margin")}
            {number("deadlineReminderHours", "Reminder hours")}
            <label>
              Retakes count{" "}
              <select className="tas2-input" value={settings.retakePolicy} onChange={(e) => setSettings({ ...settings, retakePolicy: e.target.value })}>
                {["Latest", "Best", "Original"].map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <button className="tdc-btn tdc-btn-primary" onClick={save}>Save settings</button>
            <button className="tdc-btn tdc-btn-outline" onClick={() => download("/admin/academics/report.pdf", "academic-performance.pdf")}>Download PDF</button>
          </div>

          <DataTable title="Subjects" headers={["Subject", "Assessments", "Average", "Pass rate"]}
            rows={data.subjects.map((s) => [s.courseTitle, s.assessments, pct(s.average), pct(s.passRate)])} />
          <DataTable title="Tutor activity" headers={["Tutor", "Assessments", "Published", "Pending", "Average"]}
            rows={data.tutors.map((t) => [t.name, t.assessments, t.publishedResults, t.pendingResults, pct(t.average)])} />
          <DataTable title="Students" headers={["Student", "Results", "Average", "Trend", "Weak 3 in a row", ""]}
            rows={data.students.map((s) => [s.name, s.results, pct(s.average), s.trend, s.consistentlyWeak ? "Yes" : "No",
              <button className="tdc-btn tdc-btn-outline" onClick={() => setStudent(s)}>Report</button>])} />
          <DataTable title="Weak topics" headers={["Subject", "Topic", "Average", "Weak students"]}
            rows={data.weakTopics.map((t) => [t.courseTitle, t.topicName, pct(t.average), t.weakStudents])} />
        </>
      )}
    </AdminLayout>
  );
}

export default AdminAcademics;
