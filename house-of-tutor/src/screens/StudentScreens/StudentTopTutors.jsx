// [FRIEND-B1] Top tutors by course, compare tutors and favourite tutors
import React, { useEffect, useState } from "react";
import StudentLayout from "../../components/StudentLayout";
import TutorProfileModal from "../../components/TutorProfileModal";
import api, { errorText } from "../../components/friendApi";
import RoadTime from "../../components/RoadTime"; // [FRIEND-B9]

const COMPARE_ROWS = [
  ["Rating", (t) => (t.totalReviews ? `${t.averageRating} (${t.totalReviews})` : "No reviews")],
  ["Fee per hour", (t) => (t.hourlyRate != null ? `Rs. ${t.hourlyRate}` : "—")],
  ["Qualification", (t) => t.qualification || "—"],
  ["Experience", (t) => (t.experience != null ? `${t.experience} years` : "—")],
  ["Grade", (t) => t.grade || "—"],
  ["Institute", (t) => t.institute || "—"],
  ["Verification", (t) => t.verificationStatus || "—"],
  ["Lab completed", (t) => (t.labCompleted ? "Yes" : "No")],
  ["Teaching mode", (t) => t.teachingMode || "—"],
  ["Distance", (t) => (t.distanceKm != null ? `${t.distanceKm} km` : "—")],
  ["Road travel", (t) => <RoadTime tutorId={t.tutorId} />], // [FRIEND-B9]
];

function StudentTopTutors({ onNavigate }) {
  const [tab, setTab] = useState("top");
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [compare, setCompare] = useState(null);
  const [profileId, setProfileId] = useState(null);

  useEffect(() => {
    api.get("/Student/my-courses-for-student-add-courses")
      .then((res) => {
        const list = (Array.isArray(res.data) ? res.data : []).map((c) => ({
          id: c.courseId || c.course_id,
          name: c.courseName || c.course_name,
        }));
        setCourses(list);
        if (list.length) setCourseId(String(list[0].id));
      })
      .catch((error) => alert(errorText(error, "Failed to load your courses.")));
  }, []);

  const load = async () => {
    setSelected([]);
    if (tab === "top" && !courseId) return setTutors([]);
    try {
      setLoading(true);
      const res = tab === "top"
        ? await api.get("/Student/top-tutors", { params: { courseId } })
        : await api.get("/FavouriteTutor/my-favourites");
      setTutors(res.data.tutors);
    } catch (error) {
      setTutors([]);
      alert(errorText(error, "Failed to load tutors."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tab, courseId]);

  const toggle = (id) =>
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return prev.length < 3 ? [...prev, id] : prev;
    });

  const runCompare = async () => {
    try {
      const res = await api.get("/Student/compare-tutors", { params: { courseId, tutorIds: selected.join(",") } });
      setCompare(res.data.tutors);
    } catch (error) {
      alert(errorText(error, "Failed to compare."));
    }
  };

  return (
    <StudentLayout currentScreen="studenttoptutors" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Top &amp; Favourite Tutors</h2>
          <p className="tdc-subtitle">See the best rated tutors of a course, compare them and keep favourites</p>
        </div>
      </div>

      <div className="tas2-panel">
        <div className="tdc-actions">
          <button className={`tdc-btn ${tab === "top" ? "tdc-btn-primary" : "tdc-btn-outline"}`} onClick={() => setTab("top")}>Top tutors</button>
          <button className={`tdc-btn ${tab === "fav" ? "tdc-btn-primary" : "tdc-btn-outline"}`} onClick={() => setTab("fav")}>My favourites</button>
          {tab === "top" && (
            <>
              <select className="td-modal-input" style={{ width: 260, margin: 0 }} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {courses.length === 0 && <option value="">Add a course first</option>}
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button className="tdc-btn tdc-btn-outline" disabled={selected.length < 2} onClick={runCompare}>
                Compare ({selected.length}/3)
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <p className="no-data">Loading...</p>
      ) : tutors.length === 0 ? (
        <p className="no-data">{tab === "top" ? "No tutors found for this course." : "No favourite tutors yet."}</p>
      ) : (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                {tab === "top" && <th>Compare</th>}
                <th className="tdc-col-left">Tutor</th>
                <th>Rating</th>
                <th>Subjects</th>
                <th>{tab === "top" ? "Fee / hour" : "Mode"}</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tutors.map((t) => (
                <tr key={t.tutorId}>
                  {tab === "top" && (
                    <td><input type="checkbox" className="nvt-check" checked={selected.includes(t.tutorId)} onChange={() => toggle(t.tutorId)} /></td>
                  )}
                  <td className="tdc-col-left">
                    <div className="tdc-name">{t.tutorName}</div>
                    <div className="tas2-muted">{[t.qualification, t.location].filter(Boolean).join(" · ")}</div>
                  </td>
                  <td className="tdc-nowrap">{t.totalReviews ? `★ ${t.averageRating} (${t.totalReviews})` : "No reviews"}</td>
                  <td>{t.subjects.join(", ")}</td>
                  <td className="tdc-nowrap">{tab === "top" ? (t.hourlyRate != null ? `Rs. ${t.hourlyRate}` : "—") : t.teachingMode}</td>
                  <td><button className="tdc-btn tdc-btn-outline" onClick={() => setProfileId(t.tutorId)}>View profile</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {compare && (
        <div className="td-modal-overlay" onClick={() => setCompare(null)}>
          <div className="td-modal-box av-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Compare tutors</h3>
            <div className="tdc-table-wrap">
              <table className="tdc-table">
                <thead>
                  <tr>
                    <th className="tdc-col-left"></th>
                    {compare.map((t) => <th key={t.tutorId}>{t.tutorName}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map(([label, value]) => (
                    <tr key={label}>
                      <td className="tdc-col-left"><strong>{label}</strong></td>
                      {compare.map((t) => <td key={t.tutorId}>{value(t)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={() => setCompare(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {profileId && (
        <TutorProfileModal
          tutorId={profileId}
          courseId={tab === "top" ? courseId : null}
          onClose={() => setProfileId(null)}
          onFavouriteChange={tab === "fav" ? load : undefined}
        />
      )}
    </StudentLayout>
  );
}

export default StudentTopTutors;
