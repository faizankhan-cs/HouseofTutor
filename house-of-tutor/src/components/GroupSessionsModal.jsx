// [TASK-11: Group attendance] NEW COMPONENT
// Opened by "Mark attendance" on the tutor's Groups page.
// Lists the group's classes (date + day + time) built from the COMMON free times of the tutor and
// all group members, for the last few days. The tutor clicks the class to mark attendance.
// Backend: GET /api/Tutor/group-sessions?studyGroupId=&days=
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_TUTOR } from "../assets/config";
import GroupAttendanceModal from "./GroupAttendanceModal";
import ClassReportModal from "./ClassReportModal"; // [TASK-13: Make-up class]
import { confirmDialog } from "./notifier";

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

function GroupSessionsModal({ group, onClose, onChanged }) {
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null); // { date, time } of the class being marked
  const [reload, setReload] = useState(0);
  const [makeUpId, setMakeUpId] = useState(null); // [TASK-13] make-up class being marked

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${API_TUTOR}/group-sessions?studyGroupId=${group.studyGroupId}&days=${days}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setData(res.data);
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load the group classes.");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group.studyGroupId, days, reload]);

  const sessions = data?.sessions || [];

  const refresh = () => {
    setReload(reload + 1);
    onChanged && onChanged();
  };

  // [TASK-13] a make-up is one class row per student, so cancel every row
  const cancelMakeUp = async (session) => {
    if (!await confirmDialog("Cancel this make-up class for the whole group?")) return;
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      for (const id of session.requestIds) {
        await axios.put(`${API_TUTOR}/cancel-class/${id}`, {}, { headers });
      }
      alert("Make-up class cancelled.");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel the make-up class.");
    } finally {
      refresh();
    }
  };

  return (
    <>
      <div className="td-modal-overlay" onClick={onClose}>
        <div className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()}>
          <h3 className="td-modal-title">{group.groupName}</h3>
          <p className="td-modal-subtitle">{group.courseTitle} · common class times of the tutor and all members</p>

          {loading ? (
            <p className="loader">Loading classes...</p>
          ) : !data?.hasCommonSlots && sessions.length === 0 ? (
            <p className="tas2-muted">This group has no common free time with you, so there are no classes to mark.</p>
          ) : sessions.length === 0 ? (
            <p className="tas2-muted">No classes in the last {days} days.</p>
          ) : (
            <div className="tdc-table-wrap">
              <table className="tdc-table">
                <thead>
                  <tr>
                    <th className="tdc-col-left">Date</th>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Attendance</th>
                    <th className="tdc-th-actions">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={`${s.date}-${s.time}`}>
                      <td className="tdc-col-left tdc-strong tdc-nowrap">{formatDate(s.date)}</td>
                      <td>{s.day}</td>
                      <td className="tdc-nowrap">
                        {s.time} {s.isMakeUp && <span className="tdc-type">Make-up</span>}
                        {s.isMakeUp && <div className="tas2-muted">{s.topic}</div>}
                      </td>
                      <td>{s.marked ? `Marked · ${s.present}/${s.total} present` : "Not marked"}</td>
                      <td className="tdc-nowrap">
                        <div className="tdc-actions">
                          <button
                            className="td-save-btn"
                            onClick={() => s.isMakeUp ? setMakeUpId(s.requestIds[0]) : setSelected({ date: s.date, time: s.time })}
                          >
                            {s.marked ? "Edit" : "Mark"}
                          </button>
                          {s.isMakeUp && !s.marked && (
                            <button className="tdc-btn tdc-btn-danger" onClick={() => cancelMakeUp(s)}>Cancel</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="td-modal-actions">
            {data?.hasCommonSlots && (
              <button className="td-cancel-btn" onClick={() => setDays(days + 7)}>Show earlier</button>
            )}
            <button className="td-cancel-btn" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>

      {selected && (
        <GroupAttendanceModal
          group={group}
          date={selected.date}
          time={selected.time}
          onClose={() => setSelected(null)}
          onSaved={() => { setSelected(null); refresh(); }}
        />
      )}

      {makeUpId && (
        <ClassReportModal
          requestId={makeUpId}
          onClose={() => setMakeUpId(null)}
          onSaved={() => { setMakeUpId(null); refresh(); }}
        />
      )}
    </>
  );
}

export default GroupSessionsModal;