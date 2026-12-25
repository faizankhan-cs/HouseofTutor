// [TASK-11: Group attendance] NEW SCREEN - tutor side panel "Groups"
// Lists the study groups students created with this tutor (they appear automatically) and lets
// the tutor mark Topic + Present/Absent for the whole group, class by class (common class times).
// Backend: GET /api/Tutor/my-groups
import React, { useEffect, useState } from "react";
import axios from "axios";
import { IoPeopleCircleOutline } from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import GroupSessionsModal from "../../components/GroupSessionsModal";
import EndGroupModal from "../../components/EndGroupModal"; // [GROUPFEE]
import { API_TUTOR } from "../../assets/config";

function TeacherGroups({ onNavigate }) {
  const [groups, setGroups] = useState([]);
  const [attendanceEnabled, setAttendanceEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [openGroup, setOpenGroup] = useState(null); // group whose attendance window is open
  const [ending, setEnding] = useState(null); // [GROUPFEE] group being ended

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_TUTOR}/my-groups`, { headers: { Authorization: `Bearer ${token}` } });
      setGroups(res.data.groups || []);
      setAttendanceEnabled(res.data.attendanceEnabled !== false);
    } catch (error) {
      console.error("Groups load error:", error);
      alert(error.response?.data?.message || "Failed to load groups.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <TeacherLayout currentScreen="teachergroups" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Study Groups</h2>
          <p className="tdc-subtitle">Groups students created with you. Mark the topic and attendance for each group.</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {groups.length} {groups.length === 1 ? "group" : "groups"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPeopleCircleOutline />
          <p>Loading groups...</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="tdc-empty">
          <IoPeopleCircleOutline />
          <p>No study groups yet. Groups created by students with you will appear here.</p>
        </div>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Group</th>
                <th>Course</th>
                <th className="tdc-col-left">Members</th>
                <th>Status</th>
                <th className="tdc-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.studyGroupId}>
                  <td className="tdc-col-left tdc-strong">{g.groupName}</td>
                  <td>{g.courseTitle}</td>
                  <td className="tdc-col-left">
                    <div className="tdc-strong">{g.totalMembers} / {g.maxStudents}</div>
                    <div className="tas2-muted">{g.members.map((m) => m.studentName).join(", ") || "No members yet"}</div>
                  </td>
                  <td>{g.status}</td>
                  <td>
                    {g.status === "Completed" || g.status === "Cancelled" ? (
                      <span className="tas2-muted">Group ended</span>
                    ) : attendanceEnabled ? (
                      <button
                        className="td-save-btn"
                        disabled={g.totalMembers === 0}
                        onClick={() => setOpenGroup(g)}
                      >
                        Mark attendance
                      </button>
                    ) : (
                      <span className="tas2-muted">Attendance is for non-visiting tutors</span>
                    )}
                    {g.status !== "Completed" && g.status !== "Cancelled" && (
                      <button className="td-cancel-btn" onClick={() => setEnding(g)}>End group</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ending && (
        <EndGroupModal group={ending} onClose={() => setEnding(null)} onEnded={() => { setEnding(null); fetchGroups(); }} />
      )}

      {openGroup && (
        <GroupSessionsModal
          group={openGroup}
          onClose={() => setOpenGroup(null)}
        />
      )}
    </TeacherLayout>
  );
}

export default TeacherGroups;