// [TASK-12: Attendance view] NEW COMPONENT
// Shared read-only attendance view used by Parent, Student and Teacher screens.
// `data` is the response of GET /api/Parent/child-attendance/{id}, /api/Student/my-attendance
// or /api/Tutor/student-attendance/{id}: { overall, byCourse, records }.
// attendance % = Present / (Present + Absent) over the classes where attendance was marked.
import React from "react";

const formatDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

function AttendanceView({ data, loading, onVerify }) { // [MESAM] onVerify: the student's own screen only
  if (loading) return <p className="loader">Loading attendance...</p>;
  if (!data || !data.overall) return <p className="no-data">Attendance could not be loaded.</p>;

  const { overall, byCourse = [], records = [] } = data;
  if (records.length === 0) {
    return <p className="no-data">No attendance recorded yet.</p>;
  }

  return (
    <div>
      {/* [TASK-15: Low attendance] */}
      {byCourse.filter((c) => c.lowAttendance).map((c) => (
        <div key={c.courseId} className="att-warning" style={{ background: "#fdecea", color: "#b3261e", border: "1px solid #f5c2bd", borderRadius: 8, padding: "10px 14px", marginBottom: 12 }}>
          Low attendance in <strong>{c.courseTitle}</strong>: {c.percent}% (at least 75% is required).
        </div>
      ))}
      <div className="att-cards">
        <div className="att-card">
          <div className="att-card-value">{overall.percent}%</div>
          <div className="att-card-label">Attendance</div>
        </div>
        <div className="att-card">
          <div className="att-card-value">{overall.present}</div>
          <div className="att-card-label">Present</div>
        </div>
        <div className="att-card">
          <div className="att-card-value">{overall.absent}</div>
          <div className="att-card-label">Absent</div>
        </div>
        <div className="att-card">
          <div className="att-card-value">{overall.total}</div>
          <div className="att-card-label">Classes marked</div>
        </div>
      </div>

      <h3 className="att-section">By course</h3>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr>
              <th className="tdc-col-left">Course</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Leave</th>
              <th>Excused</th>
              <th>Attendance</th>
              <th>Course Progress</th>
            </tr>
          </thead>
          <tbody>
            {byCourse.map((c) => (
              <tr key={c.courseId}>
                <td className="tdc-col-left tdc-strong">{c.courseTitle}</td>
                <td>{c.present}</td>
                <td>{c.absent}</td>
                <td>{c.leave}</td>
                <td>{c.excused}</td>
                <td className="tdc-strong">{c.percent}% <span className="tas2-muted">({c.present}/{c.total})</span></td>
                <td>
                  {/* [TASK-14: Course progress] */}
                  {c.topicsTotal > 0 ? (
                    <>
                      <div style={{ background: "#e5e7eb", borderRadius: 4, height: 8, minWidth: 120 }}>
                        <div style={{ width: `${(c.topicsDone / c.topicsTotal) * 100}%`, background: "#22a06b", borderRadius: 4, height: 8 }} />
                      </div>
                      <div className="tas2-muted">{c.topicsDone} of {c.topicsTotal} topics</div>
                    </>
                  ) : (
                    <span className="tas2-muted">No topics</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="att-section">Classes and topics</h3>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th className="tdc-col-left">Course</th>
              <th className="tdc-col-left">Topic</th>
              <th>Tutor</th>
              <th>Attendance</th>
              <th className="tdc-col-left">Remarks</th>
              <th>Verification</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => (
              <tr key={`${r.date}-${r.time}-${r.courseId}-${r.kind}-${i}`}>
                <td className="tdc-nowrap tdc-strong">{formatDate(r.date)}</td>
                <td className="tdc-nowrap">{r.time || "-"}</td>
                <td className="tdc-col-left">
                  {r.courseTitle} {r.kind !== "Class" && <span className="tdc-type">{r.kind}</span>} {/* [TASK-13] Group or Make-up */}
                </td>
                <td className="tdc-col-left">{r.topic || "-"}</td>
                <td>{r.tutorName}</td>
                <td>
                  <span className={r.isPresent ? "att-present" : r.isLeave || r.status === "Excused" ? "tdc-type" : "att-absent"}>
                    {r.status || (r.isPresent ? "Present" : r.isLeave ? "Leave" : "Absent")}
                  </span>
                </td>
                <td className="tdc-col-left">{r.remarks || "-"}</td>
                <td>
                  {onVerify && r.verification === "Pending" ? (
                    <div className="tdc-actions">
                      <button className="tdc-btn tdc-btn-primary" onClick={() => onVerify(r, true)}>Accept</button>
                      <button className="tdc-btn tdc-btn-danger" onClick={() => onVerify(r, false)}>Reject</button>
                    </div>
                  ) : (
                    <>
                      <span className={r.verification === "Rejected" ? "att-absent" : "tas2-muted"}>{r.verification}</span>
                      {r.rejectionReason && <div className="tas2-muted">{r.rejectionReason}</div>}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AttendanceView;