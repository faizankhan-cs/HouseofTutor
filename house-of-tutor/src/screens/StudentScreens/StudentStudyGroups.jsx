import React, { useEffect, useState } from "react";
import {
  IoPeopleOutline, IoMailOutline, IoAddCircleOutline, IoRefresh, IoCheckmarkCircle,
  IoCloseCircle, IoInformationCircleOutline, IoPersonAddOutline, IoCalendarOutline,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const formatDate = (d) => {
  if (!d) return "N/A";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

function StudentStudyGroups({ onNavigate }) {
  const [tab, setTab] = useState("groups");
  const [groups, setGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create form
  const [groupName, setGroupName] = useState("");
  const [tutors, setTutors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [tutorId, setTutorId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [creating, setCreating] = useState(false);

  // Manage classmates modal
  const [manageGroup, setManageGroup] = useState(null);
  const [eligible, setEligible] = useState([]);
  const [eligibleInfo, setEligibleInfo] = useState(null);
  const [eligibleLoading, setEligibleLoading] = useState(false);

  useEffect(() => {
    loadGroups();
    loadInvitations();
  }, []);

  useEffect(() => {
    if (tab === "create" && tutors.length === 0) loadTutors();
  }, [tab]);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_STUDENT}/my-study-groups`, { headers: authHeaders() });
      const data = await res.json();
      setGroups(res.ok && Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Groups load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadInvitations = async () => {
    try {
      const res = await fetch(`${API_STUDENT}/my-group-invitations`, { headers: authHeaders() });
      const data = await res.json();
      setInvitations(res.ok && Array.isArray(data.invitations) ? data.invitations : []);
    } catch (error) {
      console.error("Invitations load error:", error);
    }
  };

  const loadTutors = async () => {
    try {
      const res = await fetch(`${API_STUDENT}/non-visiting-group-tutors`, { headers: authHeaders() });
      const data = await res.json();
      setTutors(res.ok && Array.isArray(data.tutors) ? data.tutors : []);
    } catch (error) {
      console.error("Tutors load error:", error);
    }
  };

  const onTutorChange = async (value) => {
    setTutorId(value);
    setCourseId("");
    setCourses([]);
    if (!value) return;
    try {
      const res = await fetch(
        `${API_STUDENT}/non-visiting-group-tutor-courses?tutorId=${value}`,
        { headers: authHeaders() }
      );
      const data = await res.json();
      setCourses(res.ok && Array.isArray(data.courses) ? data.courses : []);
    } catch (error) {
      console.error("Courses load error:", error);
    }
  };

  const createGroup = async () => {
    if (!groupName.trim() || !tutorId || !courseId) {
      alert("Please enter a group name and select a tutor and course.");
      return;
    }
    try {
      setCreating(true);
      const res = await fetch(`${API_STUDENT}/create-study-group`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          groupName: groupName.trim(),
          tutorId: Number(tutorId),
          courseId: Number(courseId),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "Study group created");
        setGroupName("");
        setTutorId("");
        setCourseId("");
        setCourses([]);
        await loadGroups();
        setTab("groups");
      } else {
        alert(data.message || "Could not create study group");
      }
    } catch (error) {
      console.error("Create group error:", error);
      alert("Network error");
    } finally {
      setCreating(false);
    }
  };

  const respondInvitation = async (invitationId, response) => {
    try {
      const res = await fetch(`${API_STUDENT}/respond-group-invitation`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ invitationId, response }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || `Invitation ${response === "Accept" ? "accepted" : "rejected"}`);
      } else {
        alert(data.message || "Action failed");
      }
      loadInvitations();
      loadGroups();
    } catch (error) {
      console.error("Respond invitation error:", error);
      alert("Network error");
    }
  };

  // [MESAM]
  const leaveGroup = async (group) => {
    if (!window.confirm(`Leave the group "${group.groupName}"? Your upcoming classes in it are cancelled.`)) return;
    try {
      const res = await fetch(`${API_STUDENT}/leave-study-group/${group.studyGroupId}`, { method: "POST", headers: authHeaders() });
      const data = await res.json();
      alert(data.message || "Could not leave the group");
      loadGroups();
    } catch (error) {
      console.error("Leave group error:", error);
      alert("Network error");
    }
  };

  const openManage = async (group) => {
    setManageGroup(group);
    setEligible([]);
    setEligibleInfo(null);
    try {
      setEligibleLoading(true);
      const res = await fetch(
        `${API_STUDENT}/eligible-group-students?tutorId=${group.tutorId}&courseId=${group.courseId}&studyGroupId=${group.studyGroupId}`,
        { headers: authHeaders() }
      );
      const data = await res.json();
      if (res.ok) {
        setEligible(Array.isArray(data.students) ? data.students : []);
        setEligibleInfo(data);
      } else {
        alert(data.message || "Could not load classmates");
      }
    } catch (error) {
      console.error("Eligible students error:", error);
    } finally {
      setEligibleLoading(false);
    }
  };

  const inviteStudent = async (studentId) => {
    try {
      const res = await fetch(`${API_STUDENT}/add-study-group-member`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ studyGroupId: manageGroup.studyGroupId, studentId }),
      });
      const data = await res.json();
      if (res.ok) {
        setEligible((prev) => prev.filter((s) => s.studentId !== studentId));
        alert(data.message || "Invitation sent");
      } else {
        alert(data.message || "Could not send invitation");
      }
    } catch (error) {
      console.error("Invite student error:", error);
      alert("Network error");
    }
  };

  return (
    <StudentLayout currentScreen="studentstudygroups" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Study Groups</h2>
          <p className="tdc-subtitle">View and manage your Non-Visiting tutor study groups</p>
        </div>
        {tab !== "create" && (
          <button className="tdc-btn tdc-btn-primary" onClick={() => setTab("create")}>
            <IoAddCircleOutline /> Create Group
          </button>
        )}
      </div>

      <div className="sfr-tabs">
        <button
          className={`sfr-tab ${tab === "groups" ? "sfr-tab-active" : ""}`}
          onClick={() => setTab("groups")}
        >
          <IoPeopleOutline /> My Groups
          <span className="sfr-tab-count">{groups.length}</span>
        </button>
        <button
          className={`sfr-tab ${tab === "invitations" ? "sfr-tab-active" : ""}`}
          onClick={() => setTab("invitations")}
        >
          <IoMailOutline /> Invitations
          <span className="sfr-tab-count">{invitations.length}</span>
        </button>
        <button
          className={`sfr-tab ${tab === "create" ? "sfr-tab-active" : ""}`}
          onClick={() => setTab("create")}
        >
          <IoAddCircleOutline /> Create
        </button>
      </div>

      {tab === "groups" && (
        loading ? (
          <div className="tdc-empty">
            <IoPeopleOutline />
            <p>Loading study groups...</p>
          </div>
        ) : groups.length > 0 ? (
          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Group</th>
                  <th>Tutor</th>
                  <th>Course</th>
                  <th>Members</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => {
                  const pct = Math.min(100, Math.round((g.totalMembers / g.maxStudents) * 100));
                  return (
                    <tr key={g.studyGroupId}>
                      <td className="tdc-col-left">
                        <div className="tdc-student">
                          <div className="tdc-avatar"><IoPeopleOutline /></div>
                          <span className="tdc-name">{g.groupName}</span>
                        </div>
                      </td>
                      <td>{g.tutorName}</td>
                      <td className="tdc-strong">{g.courseTitle}</td>
                      <td>
                        <div className="ssg-members">
                          <span>{g.totalMembers}/{g.maxStudents} members</span>
                          <div className="ssg-bar"><div className="ssg-bar-fill" style={{ width: `${pct}%` }} /></div>
                          <span className="tas2-muted">{g.remainingSlots} {g.remainingSlots === 1 ? "slot" : "slots"} left</span>
                        </div>
                      </td>
                      <td>
                        <span className={`ssg-status ${g.status === "Open" ? "ssg-status-open" : ""}`}>{g.status}</span>
                      </td>
                      <td className="tdc-nowrap">
                        {g.isCreator ? (
                          <button className="tdc-btn tdc-btn-primary" onClick={() => openManage(g)}>
                            <IoPersonAddOutline /> Manage Classmates
                          </button>
                        ) : (
                          <span className="tas2-muted">Member</span>
                        )}{" "}
                        <button className="tdc-btn tdc-btn-danger" onClick={() => leaveGroup(g)}>Leave</button> {/* [MESAM] */}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="tdc-empty">
            <IoPeopleOutline />
            <p>You aren't in any study groups yet.</p>
          </div>
        )
      )}

      {tab === "invitations" && (
        <>
          <div className="ssg-toolbar">
            <p className="tas2-muted">Review invitations received from other students.</p>
            <button className="tdc-btn tdc-btn-outline" onClick={loadInvitations}>
              <IoRefresh /> Refresh
            </button>
          </div>
          {invitations.length > 0 ? (
            <div className="tdc-table-wrap">
              <table className="tdc-table">
                <thead>
                  <tr>
                    <th className="tdc-col-left">Group</th>
                    <th>Invited By</th>
                    <th>Tutor</th>
                    <th>Course</th>
                    <th>Members</th>
                    <th>Received</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invitations.map((i) => (
                    <tr key={i.invitationId}>
                      <td className="tdc-col-left"><span className="tdc-name">{i.groupName}</span></td>
                      <td>{i.invitedByStudentName}</td>
                      <td>{i.tutorName}</td>
                      <td className="tdc-strong">{i.courseTitle}</td>
                      <td>{i.totalMembers}/{i.maxStudents}</td>
                      <td className="tdc-nowrap">
                        <span className="tdc-time"><IoCalendarOutline /> {formatDate(i.invitationDate)}</span>
                      </td>
                      <td className="tdc-nowrap">
                        <div className="tdc-actions">
                          <button
                            className="tdc-btn tdc-btn-primary"
                            onClick={() => respondInvitation(i.invitationId, "Accept")}
                          >
                            <IoCheckmarkCircle /> Accept
                          </button>
                          <button
                            className="tdc-btn tdc-btn-danger"
                            onClick={() => respondInvitation(i.invitationId, "Reject")}
                          >
                            <IoCloseCircle /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="tdc-empty">
              <IoMailOutline />
              <p>You have no pending group invitations.</p>
            </div>
          )}
        </>
      )}

      {tab === "create" && (
        <div className="ssg-create">
          <div className="ssg-note">
            <IoInformationCircleOutline />
            <p>
              Only your approved Non-Visiting tutors and courses with accepted requests are
              available. You will automatically be the first member. Each group can contain up to
              10 active students.
            </p>
          </div>

          <label className="td-modal-label">Group Name *</label>
          <input
            type="text"
            className="td-modal-input"
            placeholder="e.g. Programming Study Group"
            maxLength={100}
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          <label className="td-modal-label">Non-Visiting Tutor *</label>
          <select
            className="td-modal-input"
            value={tutorId}
            onChange={(e) => onTutorChange(e.target.value)}
          >
            <option value="">Select your tutor</option>
            {tutors.map((t) => (
              <option key={t.tutorId} value={t.tutorId}>{t.tutorName}</option>
            ))}
          </select>

          <label className="td-modal-label">Course *</label>
          <select
            className="td-modal-input"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            disabled={!tutorId}
          >
            <option value="">{tutorId ? "Select a course" : "Select a tutor first"}</option>
            {courses.map((c) => (
              <option key={c.courseId} value={c.courseId}>{c.courseTitle}</option>
            ))}
          </select>

          <div className="td-modal-actions">
            <button className="td-save-btn" onClick={createGroup} disabled={creating}>
              {creating ? "Creating..." : "Create Study Group"}
            </button>
          </div>
        </div>
      )}

      {manageGroup && (
        <div className="custom-modal-overlay" onClick={() => setManageGroup(null)}>
          <div className="custom-modal sfr-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Manage Classmates</h3>
            <p className="fsr-subtitle">
              {manageGroup.groupName} · {manageGroup.courseTitle}
              {eligibleInfo && ` · ${eligibleInfo.totalMembers}/${eligibleInfo.maxStudents} members`}
            </p>

            <div className="sfr-results">
              {eligibleLoading ? (
                <p className="no-data">Loading classmates...</p>
              ) : eligible.length === 0 ? (
                <p className="no-data">No eligible classmates to invite.</p>
              ) : (
                eligible.map((s) => (
                  <div key={s.studentId} className="sfr-result-row">
                    <span className="tdc-name">{s.fullName}</span>
                    <button className="tdc-btn tdc-btn-primary" onClick={() => inviteStudent(s.studentId)}>
                      <IoPersonAddOutline /> Invite
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={() => setManageGroup(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentStudyGroups;
