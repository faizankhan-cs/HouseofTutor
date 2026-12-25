import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  IoAdd, IoClose, IoSearchOutline, IoBookOutline, IoSchoolOutline, IoCashOutline,
  IoChevronDown, IoChevronUp,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

const EMPTY_FORM = {
  grade: "",
  institute: "",
  hourlyRate: "",
  previousTeacher: "",
  studyYear: "",
  programmingLanguage: "",
  labCompleted: false,
  transcript: null, // [FRIEND-B1]
};

const NOT_AVAILABLE = "Not available";

const yesNo = (value) => (value ? "Yes" : "No");

const formatDate = (value) => {
  if (!value) return NOT_AVAILABLE;
  const d = new Date(value);
  return isNaN(d.getTime()) ? NOT_AVAILABLE : d.toLocaleDateString();
};

const statusClass = (status) => {
  const s = (status || "").toLowerCase();
  if (s === "verified" || s === "approved") return "tas2-status-verified";
  if (s === "rejected") return "tas2-status-rejected";
  return "tas2-status-pending";
};

function TeacherAddSubject({ onNavigate }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mySubjects, setMySubjects] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [expandedId, setExpandedId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      onNavigate("");
      return;
    }
    fetchMyCourses();
    fetchAllAvailableCourses();
  }, [token]);

  const fetchMyCourses = async () => {
    try {
      const res = await axios.get(`${API_TUTOR}/my-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(res.data) ? res.data : res.data?.courses;
      setMySubjects(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching my courses", err);
    }
  };

  const fetchAllAvailableCourses = async () => {
    try {
      const res = await axios.get(`${API_TUTOR}/all-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailableCourses(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching all courses", err);
    }
  };

  const openDetails = (course) => {
    setForm(EMPTY_FORM);
    setSelectedCourse(course);
  };

  const closeDetails = () => {
    if (loading) return;
    setSelectedCourse(null);
    setForm(EMPTY_FORM);
  };

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const setCheck = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.checked }));

  const handleSaveCourse = async () => {
    const grade = form.grade.trim().toUpperCase();
    const rate = parseFloat(form.hourlyRate);
    const institute = form.institute.trim();
    const previousTeacher = form.previousTeacher.trim();
    const studyYear = form.studyYear.trim() === "" ? null : parseInt(form.studyYear, 10);
    const language = form.programmingLanguage.trim();

    if (!["A", "B", "C", "D", "F"].includes(grade)) return alert("Please select a grade.");
    if (!institute) return alert("Please enter the institute name.");
    if (isNaN(rate) || rate <= 0) return alert("Please enter a valid hourly rate.");
    if (!previousTeacher) return alert("Please enter the previous teacher name.");
    if (studyYear !== null && (isNaN(studyYear) || studyYear < 1900 || studyYear > new Date().getFullYear())) {
      return alert("Please enter a valid study year.");
    }
    // [FRIEND-B1] the admin decides which courses are programming / lab courses
    if (selectedCourse.is_programming && !language) {
      return alert("Please enter the programming language.");
    }
    if (!form.transcript) return alert("Please choose your transcript file.");
    if (form.transcript.size > 10 * 1024 * 1024) return alert("The transcript cannot be larger than 10 MB.");

    // [FRIEND-B1: Compulsory transcript] sent as a form so the file goes with the course
    const payload = new FormData();
    const add = (name, value) => payload.append(`Courses[0].${name}`, value);
    add("CourseId", selectedCourse.course_id);
    add("Grade", grade);
    add("Institute", institute);
    add("HourlyRate", rate);
    add("PreviousTeacher", previousTeacher);
    if (studyYear !== null) add("StudyYear", studyYear);
    if (selectedCourse.is_programming) add("ProgrammingLanguage", language);
    if (selectedCourse.has_lab_component) add("LabCompleted", form.labCompleted);
    add("TranscriptFile", form.transcript);

    setLoading(true);
    try {
      await axios.post(
        `${API_TUTOR}/add-courses`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Subject added successfully!");
      setSelectedCourse(null);
      setForm(EMPTY_FORM);
      setDropdownOpen(false);
      setSearchTerm("");
      fetchMyCourses();
      fetchAllAvailableCourses();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add subject");
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = availableCourses.filter(course =>
    (course.course_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <TeacherLayout currentScreen="teacher-addsubject" onNavigate={onNavigate}>
      <div className="tas2-header">
        <div>
          <h2 className="tas2-title">My Courses</h2>
          <p className="tas2-subtitle">Subjects you are currently offering</p>
        </div>
        <div className="tas2-header-right">
          <span className="tas2-count">{mySubjects.length}</span>
          <button
            className={`tas2-btn ${dropdownOpen ? "tas2-btn-outline" : "tas2-btn-primary"}`}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {dropdownOpen ? <><IoClose /> Close</> : <><IoAdd /> Add Subject</>}
          </button>
        </div>
      </div>

      {dropdownOpen && (
        <div className="tas2-panel tas2-add-panel">
          <div className="tas2-panel-head">
            <h3 className="tas2-panel-title">Add a Subject</h3>
            <div className="tas2-search">
              <IoSearchOutline />
              <input
                type="text"
                placeholder="Search subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="tas2-table-scroll">
            <table className="tas2-table">
              <thead>
                <tr>
                  <th className="tas2-col-left">Course</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.length > 0 ? (
                  filteredCourses.map((course) => (
                    <tr key={course.course_id}>
                      <td className="tas2-strong tas2-col-left">{course.course_name}</td>
                      <td className="tas2-right">
                        <button
                          className="tas2-btn tas2-btn-primary tas2-btn-sm"
                          onClick={() => openDetails(course)}
                        >
                          <IoAdd /> Add
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="tas2-no-match">No course found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mySubjects.length > 0 ? (
        <div className="tas2-panel tas2-table-scroll">
          <table className="tas2-table">
            <thead>
              <tr>
                <th>#</th>
                <th className="tas2-col-left">Subject</th>
                <th>Institute</th>
                <th>Hourly Rate</th>
                <th>Grade</th>
                <th>Verification</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {mySubjects.map((subject, index) => {
                const grade = (subject.grade || "").toUpperCase();
                const rowId = subject.course_id ?? index;
                const expanded = expandedId === rowId;
                const status = subject.grade_verification_status || "Pending";
                return (
                  <React.Fragment key={rowId}>
                    <tr>
                      <td className="tas2-muted">{index + 1}</td>
                      <td className="tas2-col-left">
                        <div className="tas2-subject">
                          <span className="tas2-subject-icon"><IoBookOutline /></span>
                          <div>
                            <div className="tas2-strong">{subject.course_name}</div>
                            <div className="tas2-muted tas2-course-id">Course ID: {subject.course_id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="tas2-institute">
                          <IoSchoolOutline /> {subject.institute || "—"}
                        </span>
                      </td>
                      <td className="tas2-nowrap">
                        <span className="tas2-rate">
                          <IoCashOutline className="tas2-rate-icon" />
                          <strong>Rs. {subject.hourly_rate || 0}</strong>
                          <span className="tas2-muted"> / hour</span>
                        </span>
                      </td>
                      <td>
                        <span className={`tas2-grade ${grade ? `tas2-grade-${grade.toLowerCase()}` : ""}`}>
                          {grade ? `Grade ${grade}` : "N/A"}
                        </span>
                      </td>
                      <td>
                        <span className={`tas2-status ${statusClass(status)}`}>{status}</span>
                      </td>
                      <td className="tas2-right">
                        <button
                          className="tas2-btn tas2-btn-outline tas2-btn-sm"
                          onClick={() => setExpandedId(expanded ? null : rowId)}
                        >
                          {expanded ? <><IoChevronUp /> Hide</> : <><IoChevronDown /> Details</>}
                        </button>
                      </td>
                    </tr>

                    {expanded && (
                      <tr className="tas2-detail-row">
                        <td colSpan={7}>
                          <div className="tas2-detail-grid">
                            <div className="tas2-detail-section">
                              <h4>Course Information</h4>
                              <p><span>Institute:</span> {subject.institute || NOT_AVAILABLE}</p>
                              <p><span>Hourly Rate:</span> <b className="tas2-accent">Rs. {subject.hourly_rate || 0} / hour</b></p>
                            </div>

                            <div className="tas2-detail-section">
                              <h4>Previous Teacher Information</h4>
                              <p><span>Teacher:</span> {subject.previous_teacher || NOT_AVAILABLE}</p>
                              <p><span>Teacher Institute:</span> {subject.previous_teacher_institute || NOT_AVAILABLE}</p>
                              <p><span>Study Year:</span> {subject.study_year || NOT_AVAILABLE}</p>
                              <p><span>Description:</span> {subject.previous_teacher_description || NOT_AVAILABLE}</p>
                            </div>

                            <div className="tas2-detail-section">
                              <h4>Programming Information</h4>
                              <p>
                                <span>Programming Subject:</span>{" "}
                                <b className={subject.is_programming_subject ? "tas2-accent" : ""}>
                                  {yesNo(subject.is_programming_subject)}
                                </b>
                              </p>
                              <p>
                                <span>Programming Language:</span>{" "}
                                {subject.is_programming_subject && subject.programming_language
                                  ? subject.programming_language
                                  : NOT_AVAILABLE}
                              </p>
                              <p>
                                <span>Lab Completed:</span>{" "}
                                {subject.is_programming_subject && subject.lab_completed != null ? (
                                  <b className={subject.lab_completed ? "tas2-accent" : ""}>
                                    {yesNo(subject.lab_completed)}
                                  </b>
                                ) : (
                                  NOT_AVAILABLE
                                )}
                              </p>
                            </div>

                            <div className="tas2-detail-section">
                              <h4>Grade Verification</h4>
                              <p>
                                <span>Status:</span>{" "}
                                <span className={`tas2-status ${statusClass(status)}`}>{status}</span>
                              </p>
                              <p><span>Verified By:</span> {subject.verified_by ?? NOT_AVAILABLE}</p>
                              <p><span>Verified Date:</span> {formatDate(subject.verified_date)}</p>
                              <p><span>Remarks:</span> {subject.verification_remarks || NOT_AVAILABLE}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tas2-empty">
          <IoBookOutline />
          <p>No subjects added yet — click Add Subject to start.</p>
        </div>
      )}

      {selectedCourse && (
        <div className="td-modal-overlay" onClick={closeDetails}>
          <div className="td-modal-box tas2-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="tas2-modal-title">Add Subject Details</h3>
            <p className="tas2-modal-course">{selectedCourse.course_name}</p>

            <div className="admin-modal-two-col">
              <div>
                <label className="tas2-modal-label">Grade Achieved <span className="admin-required">*</span></label>
                <select
                  className="td-modal-input"
                  value={form.grade}
                  onChange={setField("grade")}
                  disabled={loading}
                >
                  <option value="" disabled>e.g. A, B, C, D, F</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                  <option value="F">F</option>
                </select>
              </div>
              <div>
                <label className="tas2-modal-label">Institute <span className="admin-required">*</span></label>
                <input
                  type="text"
                  maxLength={150}
                  className="td-modal-input"
                  placeholder="e.g. BIIT University"
                  value={form.institute}
                  onChange={setField("institute")}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="admin-modal-two-col">
              <div>
                <label className="tas2-modal-label">Hourly Rate (PKR) <span className="admin-required">*</span></label>
                <input
                  type="number"
                  min="1"
                  className="td-modal-input"
                  placeholder="e.g. 1500"
                  value={form.hourlyRate}
                  onChange={setField("hourlyRate")}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="tas2-modal-label">Previous Teacher <span className="admin-required">*</span></label>
                <input
                  type="text"
                  maxLength={150}
                  className="td-modal-input"
                  placeholder="e.g. Sir Munir"
                  value={form.previousTeacher}
                  onChange={setField("previousTeacher")}
                  disabled={loading}
                />
              </div>
            </div>

            <label className="tas2-modal-label">Study Year (Optional)</label>
            <input
              type="number"
              className="td-modal-input"
              placeholder="e.g. 2024"
              value={form.studyYear}
              onChange={setField("studyYear")}
              disabled={loading}
            />

            {/* [FRIEND-B1] shown according to what the admin set for the course */}
            {selectedCourse.is_programming && (
              <div className="tas2-programming-box">
                <label className="tas2-modal-label">Programming Language <span className="admin-required">*</span></label>
                <input
                  type="text"
                  maxLength={100}
                  className="td-modal-input"
                  placeholder="e.g. Java, C++, Python"
                  value={form.programmingLanguage}
                  onChange={setField("programmingLanguage")}
                  disabled={loading}
                />
                <div className="tas2-check-hint">Enter the exact language name available in the system.</div>
              </div>
            )}

            {selectedCourse.has_lab_component && (
              <label className="tas2-check-card tas2-lab-card">
                <input
                  type="checkbox"
                  checked={form.labCompleted}
                  onChange={setCheck("labCompleted")}
                  disabled={loading}
                />
                <div>
                  <div className="tas2-lab-heading">Lab</div>
                  <div className="tas2-check-title">I have completed / attended the lab</div>
                  <div className="tas2-check-hint">
                    Check this option if you have completed or attended the practical lab.
                  </div>
                </div>
              </label>
            )}

            <label className="tas2-modal-label">Transcript (PDF, JPG or PNG, up to 10 MB) <span className="admin-required">*</span></label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="td-modal-input"
              onChange={(e) => setForm((prev) => ({ ...prev, transcript: e.target.files?.[0] || null }))}
              disabled={loading}
            />

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={closeDetails} disabled={loading}>
                Cancel
              </button>
              <button className="td-save-btn" onClick={handleSaveCourse} disabled={loading}>
                {loading ? "Saving..." : "Save Course"}
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

export default TeacherAddSubject;
