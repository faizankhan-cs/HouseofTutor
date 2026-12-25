import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoBookOutline,
  IoTrashOutline,
  IoTrendingDownOutline,
  IoTrendingUpOutline,
  IoCalendarOutline,
  IoAddOutline,
  IoInformationCircleOutline,
} from "react-icons/io5";
import AdminLayout from "../../components/AdminLayout";
import EditSubjectModal from "../../components/EditSubjectModal"; // [FRIEND-B1]
import { API_ADMIN } from "../../assets/config";
import { confirmDialog } from "../../components/notifier";
import CourseTopicsModal from "../../components/CourseTopicsModal"; // [TASK-11: Course topics]

const getSubjectInitials = (name) => {
  if (!name) return "SB";
  const words = name.trim().split(" ");
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const formatRate = (value) =>
  value != null ? `Rs. ${Number(value).toLocaleString()}` : "Not Set";

const EMPTY_FORM = {
  courseTitle: "",
  institute: "",
  courseCode: "",
  program: "",
  description: "",
  durationWeeks: "16",
  classesPerWeek: "1",
  minRate: "",
  maxRate: "",
  visitingMinRate: "", // [FRIEND-B3] min/max above are the non-visiting range
  visitingMaxRate: "",
  isProgramming: false, // [FRIEND-B1]
  hasLabComponent: false, // [FRIEND-B1]
};

function AdminSubject({ onNavigate }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [topicsFor, setTopicsFor] = useState(null); // [TASK-11: Course topics] subject whose topics window is open
  const [editing, setEditing] = useState(null); // [FRIEND-B1]

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_ADMIN}/all-subjects`);
      setSubjects(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Fetch subjects error:", error);
    } finally {
      setLoading(false);
    }
  };

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const totalClasses =
    (parseInt(form.durationWeeks, 10) || 0) * (parseInt(form.classesPerWeek, 10) || 0);

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setForm(EMPTY_FORM);
  };

  const handleAddSubject = async () => {
    const weeks = parseInt(form.durationWeeks, 10);
    const perWeek = parseInt(form.classesPerWeek, 10);
    const hasMin = form.minRate.trim() !== "";
    const hasMax = form.maxRate.trim() !== "";

    if (!form.courseTitle.trim()) return alert("Please enter course title");
    if (!form.institute.trim()) return alert("Please enter institute / university");
    if (!form.courseCode.trim()) return alert("Please enter university course code");
    if (!weeks || weeks <= 0) return alert("Duration (weeks) must be greater than zero");
    if (!perWeek || perWeek <= 0) return alert("Classes per week must be greater than zero");
    if (hasMin !== hasMax) return alert("Enter both minimum and maximum rate, or leave both empty");
    if (hasMin && (Number(form.minRate) < 0 || Number(form.maxRate) < 0)) {
      return alert("Rates cannot be negative");
    }
    if (hasMin && Number(form.minRate) > Number(form.maxRate)) {
      return alert("Minimum rate cannot be greater than maximum rate");
    }

    try {
      setSaving(true);
      const response = await axios.post(`${API_ADMIN}/add-subject`, {
        courseTitle: form.courseTitle.trim(),
        institute: form.institute.trim(),
        courseCode: form.courseCode.trim(),
        program: form.program.trim() || null,
        description: form.description.trim() || null,
        standardDurationWeeks: weeks,
        standardClassesPerWeek: perWeek,
        minRate: hasMin ? Number(form.minRate) : null,
        maxRate: hasMax ? Number(form.maxRate) : null,
        visitingMinRate: form.visitingMinRate ? Number(form.visitingMinRate) : null, // [FRIEND-B3]
        visitingMaxRate: form.visitingMaxRate ? Number(form.visitingMaxRate) : null,
        // [FRIEND-B1] null leaves an existing course as it is
        isProgramming: form.isProgramming || null,
        hasLabComponent: form.hasLabComponent || null,
      });
      alert(response.data?.message || "Course added successfully");
      setForm(EMPTY_FORM);
      setShowForm(false);
      fetchSubjects();
    } catch (error) {
      console.error("Add subject error:", error);
      alert(error.response?.data?.message || "Failed to add course");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!await confirmDialog("Are you sure you want to delete this subject?")) return;
    try {
      const response = await axios.delete(`${API_ADMIN}/delete-subject/${id}`);
      alert(response.data?.message || "Subject deleted successfully");
      fetchSubjects();
    } catch (error) {
      console.error("Delete subject error:", error);
      alert(error.response?.data?.message || "Failed to delete subject");
    }
  };

  return (
    <AdminLayout currentScreen="adminsubject" onNavigate={onNavigate}>

      <div className="admin-subject-header">
        <h2 className="admin-subject-title">Subject Management</h2>
        <p className="admin-subject-subtitle">
          Manage courses, university course codes, standard course duration, weekly classes and tutor hourly rates.
        </p>
      </div>

      {!loading && (
        <div className="admin-stats-banner">
          <div className="admin-stats-banner-left">
            <IoBookOutline />
            <span>Total Courses: <span className="admin-stats-banner-count">{subjects.length}</span></span>
          </div>
          <button className="admin-btn-add-inline" onClick={() => setShowForm(true)}>
            <IoAddOutline /> Add New
          </button>
        </div>
      )}

      {loading ? (
        <p className="loader">Loading subjects...</p>
      ) : subjects.length > 0 ? (
        subjects.map((subject) => (
          <div className="admin-subject-row admin-subject-row-wide" key={subject.id}>
            <span className="admin-subject-avatar">{getSubjectInitials(subject.courseTitle)}</span>

            <div className="admin-subject-info">
              <p className="admin-subject-name admin-subject-name-left">{subject.courseTitle}</p>
              <p className="admin-subject-id">Course ID: {subject.id}</p>
            </div>

            <div className="admin-plan-box">
              <div className="admin-plan-box-title"><IoCalendarOutline /> Standard Course Plan</div>
              <div className="admin-plan-stats">
                <div className="admin-plan-stat">
                  <span className="admin-plan-stat-value">{subject.standardDurationWeeks ?? "-"}</span>
                  <span className="admin-plan-stat-label">Weeks</span>
                </div>
                <div className="admin-plan-stat">
                  <span className="admin-plan-stat-value">{subject.standardClassesPerWeek ?? "-"}</span>
                  <span className="admin-plan-stat-label">Classes / Week</span>
                </div>
                <div className="admin-plan-stat">
                  <span className="admin-plan-stat-value">{subject.totalStandardClasses ?? "-"}</span>
                  <span className="admin-plan-stat-label">Total Classes</span>
                </div>
              </div>
            </div>

            <div className="admin-rate-pill-row admin-rate-pill-row-inline">
              <div className="admin-rate-pill min">
                <div className="admin-rate-pill-label"><IoTrendingDownOutline /> Min Rate</div>
                <div className="admin-rate-pill-value">{formatRate(subject.minRate)}</div>
              </div>
              <div className="admin-rate-pill max">
                <div className="admin-rate-pill-label"><IoTrendingUpOutline /> Max Rate</div>
                <div className="admin-rate-pill-value">{formatRate(subject.maxRate)}</div>
              </div>
            </div>

            {/* [TASK-11: Course topics] */}
            <button className="td-cancel-btn" onClick={() => setTopicsFor(subject)}>Topics</button>

            <button className="td-cancel-btn" onClick={() => setEditing(subject)}>Edit</button> {/* [FRIEND-B1] */}

            <button className="admin-subject-delete-btn" onClick={() => handleDeleteSubject(subject.id)}>
              <IoTrashOutline />
            </button>
          </div>
        ))
      ) : (
        <p className="no-data">No subjects found.</p>
      )}

      {/* [TASK-11: Course topics] */}
      {topicsFor && <CourseTopicsModal course={topicsFor} onClose={() => setTopicsFor(null)} />}
      {editing && <EditSubjectModal subject={editing} onClose={() => setEditing(null)} onSaved={fetchSubjects} />} {/* [FRIEND-B1] */}

      {showForm && (
        <div className="td-modal-overlay" onClick={closeForm}>
          <div className="td-modal-box admin-course-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Add Course</h3>
            <p className="td-modal-subtitle">Enter course, university and standard plan details</p>

            <label className="td-modal-label">Course Title <span className="admin-required">*</span></label>
            <input
              type="text"
              className="td-modal-input"
              placeholder="e.g. Object Oriented Programming"
              value={form.courseTitle}
              onChange={setField("courseTitle")}
              disabled={saving}
            />

            <div className="admin-modal-two-col">
              <div>
                <label className="td-modal-label">Institute / University <span className="admin-required">*</span></label>
                <input
                  type="text"
                  className="td-modal-input"
                  placeholder="e.g. PMAS Arid Agriculture University"
                  value={form.institute}
                  onChange={setField("institute")}
                  disabled={saving}
                />
              </div>
              <div>
                <label className="td-modal-label">University Course Code <span className="admin-required">*</span></label>
                <input
                  type="text"
                  className="td-modal-input"
                  placeholder="e.g. CSC-201"
                  value={form.courseCode}
                  onChange={setField("courseCode")}
                  disabled={saving}
                />
              </div>
            </div>

            <label className="td-modal-label">Program <span className="admin-optional">(Optional)</span></label>
            <input
              type="text"
              className="td-modal-input"
              placeholder="e.g. BS Software Engineering"
              value={form.program}
              onChange={setField("program")}
              disabled={saving}
            />

            <label className="td-modal-label">Description <span className="admin-optional">(Optional)</span></label>
            <textarea
              className="td-modal-input admin-modal-textarea"
              placeholder="Enter course description..."
              value={form.description}
              onChange={setField("description")}
              disabled={saving}
            />

            <div className="admin-modal-section admin-modal-section-plan">
              <div className="admin-modal-section-title">
                <IoCalendarOutline /> Standard Course Plan <span className="admin-required">*</span>
              </div>
              <p className="admin-modal-section-hint">
                Set the normal duration and number of classes conducted per week for this course.
              </p>
              <div className="admin-modal-two-col">
                <div>
                  <label className="td-modal-label">Duration (Weeks) <span className="admin-required">*</span></label>
                  <input
                    type="number"
                    min="1"
                    className="td-modal-input"
                    value={form.durationWeeks}
                    onChange={setField("durationWeeks")}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label className="td-modal-label">Classes / Week <span className="admin-required">*</span></label>
                  <input
                    type="number"
                    min="1"
                    className="td-modal-input"
                    value={form.classesPerWeek}
                    onChange={setField("classesPerWeek")}
                    disabled={saving}
                  />
                </div>
              </div>
              <div className="admin-total-classes">
                <div>
                  <div className="admin-total-classes-title">Total Standard Classes</div>
                  <div className="admin-total-classes-sub">Weeks × Classes per week</div>
                </div>
                <span className="admin-total-classes-value">{totalClasses}</span>
              </div>
            </div>

            {/* [FRIEND-B1: Programming / lab course] */}
            {[["isProgramming", "Programming course (tutors must give their language)"], ["hasLabComponent", "Has a lab (tutors say whether they did it)"]].map(([key, label]) => (
              <label key={key} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.checked }))}
                  disabled={saving}
                />
                {label}
              </label>
            ))}

            <div className="admin-modal-section">
              <div className="admin-modal-section-title">Course Hourly Rate</div>
              <p className="admin-modal-section-hint">
                Required when creating a new common course. For an existing course, leave both empty or enter both rates.
              </p>
              <div className="admin-modal-two-col">
                <div>
                  <label className="td-modal-label">Non-visiting min rate (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    className="td-modal-input"
                    placeholder="e.g. 500"
                    value={form.minRate}
                    onChange={setField("minRate")}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label className="td-modal-label">Non-visiting max rate (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    className="td-modal-input"
                    placeholder="e.g. 2500"
                    value={form.maxRate}
                    onChange={setField("maxRate")}
                    disabled={saving}
                  />
                </div>
                {[["visitingMinRate", "Visiting min rate (PKR)"], ["visitingMaxRate", "Visiting max rate (PKR)"]].map(([key, label]) => (
                  <div key={key}>
                    <label className="td-modal-label">{label}</label>
                    <input type="number" min="0" className="td-modal-input" placeholder="Same as non-visiting" value={form[key]} onChange={setField(key)} disabled={saving} />
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-modal-info">
              <IoInformationCircleOutline />
              <p>
                If the course title already exists, the system adds the new university-specific course code and
                updates the common course's standard duration and classes per week. Existing student course plans
                remain unchanged. For a new course, both minimum and maximum rates are required.
              </p>
            </div>

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button className="td-save-btn" onClick={handleAddSubject} disabled={saving}>
                {saving ? "Saving..." : "Save Course"}
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}

export default AdminSubject;
