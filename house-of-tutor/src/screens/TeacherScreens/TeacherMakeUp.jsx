// [TASK-13: Make-up class] NEW SCREEN - tutor side panel "Make-up Classes"
// Lists the students / study groups that have left topics and lets the tutor book a make-up class.
// Backend: GET /api/Tutor/makeup-list
import React, { useEffect, useState } from "react";
import axios from "axios";
import { IoRefreshCircleOutline } from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import MakeUpModal from "../../components/MakeUpModal";
import { API_TUTOR } from "../../assets/config";
import MakeUpActions from "../../components/MakeUpActions"; // [FRIEND-B6]

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

function TeacherMakeUp({ onNavigate }) {
  const [items, setItems] = useState([]);
  const [noTopicCourses, setNoTopicCourses] = useState([]);
  const [attendanceEnabled, setAttendanceEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // row whose booking window is open

  useEffect(() => {
    fetchList();
  }, []);

  const fetchList = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_TUTOR}/makeup-list`, { headers: { Authorization: `Bearer ${token}` } });
      setItems(res.data.items || []);
      setNoTopicCourses(res.data.noTopicCourses || []);
      setAttendanceEnabled(res.data.attendanceEnabled !== false);
    } catch (error) {
      console.error("Left topics load error:", error);
      alert(error.response?.data?.message || "Failed to load left topics.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <TeacherLayout currentScreen="teachermakeup" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Make-up Classes</h2>
          <p className="tdc-subtitle">Topics a student missed or has not been taught yet.</p>
        </div>
        {!loading && (
          <span className="tdc-count">
            {items.length} {items.length === 1 ? "entry" : "entries"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoRefreshCircleOutline />
          <p>Loading left topics...</p>
        </div>
      ) : !attendanceEnabled ? (
        <div className="tdc-empty">
          <IoRefreshCircleOutline />
          <p>Make-up classes are for non-visiting tutors.</p>
        </div>
      ) : items.length === 0 ? (
        <div className="tdc-empty">
          <IoRefreshCircleOutline />
          <p>No left topics. Every listed topic has been attended.</p>
        </div>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Student / Group</th>
                <th>Course</th>
                <th className="tdc-col-left">Left Topics</th>
                <th className="tdc-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.studyGroupId ? `g${item.studyGroupId}` : `s${item.studentId}-${item.courseId}`}>
                  <td className="tdc-col-left">
                    <div className="tdc-strong">{item.name}</div>
                    {item.studyGroupId && <div className="tas2-muted">Group: {item.members.join(", ")}</div>}
                  </td>
                  <td>{item.courseTitle}</td>
                  <td className="tdc-col-left">
                    {item.leftTopics.map((t) => (
                      <div key={t.topic}>
                        <span className="tdc-strong">{t.topic}</span>
                        <span className="tas2-muted">
                          {" "}· {t.reason}{item.studyGroupId ? ` · ${t.students.join(", ")}` : ""}
                        </span>
                      </div>
                    ))}
                    {item.leftTopics.length === 0 && <span className="tas2-muted">None</span>}
                  </td>
                  <td>
                    {item.booked ? (
                      <div>
                        <div className="tdc-strong">Booked: {formatDate(item.booked.date)}</div>
                        <div className="tas2-muted">{item.booked.day} {item.booked.time}</div>
                        {item.studyGroupId && <div className="tas2-muted">Mark it from Groups</div>}
                        <MakeUpActions item={item} onChanged={fetchList} />
                      </div>
                    ) : (
                      <button className="td-save-btn" onClick={() => setSelected(item)}>
                        Arrange make-up
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && noTopicCourses.length > 0 && (
        <p className="tas2-muted">
          Not listed because the admin has added no topics: {noTopicCourses.join(", ")}.
        </p>
      )}

      {selected && (
        <MakeUpModal
          item={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            fetchList();
          }}
        />
      )}
    </TeacherLayout>
  );
}

export default TeacherMakeUp;
