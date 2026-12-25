import React, { useEffect, useState } from "react";
import axios from "axios";
import { IoAdd, IoClose, IoBookOutline, IoDocumentTextOutline, IoSearchOutline, IoTicketOutline } from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import ContentActions from "../../components/ContentActions"; // [FRIEND-B1]
import { API_STUDENT, SERVER_BASE } from "../../assets/config";

const PLAN_OPTIONS = [
  { key: "normal", label: "Normal - 16 weeks, 1 class per week" },
  { key: "fast8", label: "Fast Track - 8 weeks, 2 classes per week" },
  { key: "fast4", label: "Fast Track - 4 weeks, 4 classes per week" },
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
const MAX_FILE_SIZE = 100 * 1024 * 1024;

function StudentAddCourses({ onNavigate }) {
  const [myCourses, setMyCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [planKey, setPlanKey] = useState("normal");

  // Course content state
  const [contentCourse, setContentCourse] = useState(null);
  const [contentList, setContentList] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchMyCourses();
  }, []);

  // Catalog search: partial course name or course code, debounced
  useEffect(() => {
    const timer = setTimeout(() => fetchAllAvailableCourses(catalogSearch), 300);
    return () => clearTimeout(timer);
  }, [catalogSearch]);

  const fetchMyCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/my-courses-for-student-add-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyCourses(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error("Fetch Error:", e);
    }
  };

  const fetchAllAvailableCourses = async (search = catalogSearch) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/all-courses`, {
        headers: { Authorization: `Bearer ${token}` },
        params: search.trim() ? { search: search.trim() } : {},
      });
      const list = Array.isArray(res.data) ? res.data : res.data?.data;
      setAvailableCourses(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error("Fetch All Error:", e);
    }
  };

  const handleAddCourse = async (courseId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("No token found. Please login again.");
      return;
    }

    setLoading(true);
    try {
      // Backend identifies the student from the JWT itself;
      // it needs the courseIds and the chosen plan.
      const payload = {
        courseIds: [parseInt(courseId)],
        planKey,
      };

      const response = await axios.post(
        `${API_STUDENT}/add-courses`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200 || response.status === 201) {
        alert("Course added successfully!");
        setShowModal(false);
        setCatalogSearch("");
        fetchMyCourses();
        fetchAllAvailableCourses(""); // refresh so the added course drops out of the list
      }
    } catch (e) {
      console.error("Add Course Error:", e.response?.data);
      alert(e.response?.data?.message || "Failed to add course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openContentModal = (course) => {
    setContentCourse(course);
    setUploadTitle("");
    setUploadDescription("");
    setUploadFile(null);
    fetchContent(course.courseId || course.course_id);
  };

  const closeContentModal = () => {
    if (uploading) return;
    setContentCourse(null);
    setContentList([]);
  };

  const fetchContent = async (courseId) => {
    setContentLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_STUDENT}/my-course-content/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setContentList(res.data?.data || []);
    } catch (e) {
      console.error("Fetch Course Content Error:", e);
    } finally {
      setContentLoading(false);
    }
  };

  const handleUploadContent = async () => {
    if (!uploadTitle.trim()) {
      alert("Please enter a title.");
      return;
    }
    if (!uploadFile) {
      alert("Please choose a file to upload.");
      return;
    }
    const ext = uploadFile.name.slice(uploadFile.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      alert("Only PDF, DOC, DOCX, JPG, JPEG and PNG files are allowed.");
      return;
    }
    if (uploadFile.size > MAX_FILE_SIZE) {
      alert("File size cannot be greater than 100 MB.");
      return;
    }

    const courseId = contentCourse.courseId || contentCourse.course_id;
    const formData = new FormData();
    formData.append("course_id", courseId);
    formData.append("title", uploadTitle.trim());
    if (uploadDescription.trim()) formData.append("description", uploadDescription.trim());
    formData.append("file", uploadFile);

    setUploading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_STUDENT}/upload-course-content`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Course content uploaded successfully!");
      setUploadTitle("");
      setUploadDescription("");
      setUploadFile(null);
      fetchContent(courseId);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to upload course content.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <StudentLayout currentScreen="student-addsubject" onNavigate={onNavigate}>
      <div>
        <div className="tas2-header tdc-header-center">
          <div>
            <h2 className="tas2-title">My Courses</h2>
            <p className="tas2-subtitle">Courses you are currently learning</p>
          </div>
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tas2-count">{myCourses.length}</span>
            <button
              className={`tas2-btn ${showModal ? "tas2-btn-outline" : "tas2-btn-primary"}`}
              onClick={() => setShowModal(!showModal)}
            >
              {showModal ? <><IoClose /> Close</> : <><IoAdd /> Add Course</>}
            </button>
          </div>
        </div>

        {showModal && (
          <div className="tas2-panel tas2-add-panel">
            <div className="tas2-panel-head">
              <div>
                <h3 className="tas2-panel-title">Course Catalog</h3>
                <p className="tas2-muted scat-subtitle">Search by course name or course code</p>
              </div>
              <div className="tas2-search">
                <IoSearchOutline />
                <input
                  type="text"
                  placeholder="Search course name or code (e.g. OOP, CSC-201)"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  autoFocus
                />
              </div>
            </div>
            <div className="tas2-plan-row">
              <label className="td-modal-label" htmlFor="tas2-plan">Course plan</label>
              <select
                id="tas2-plan"
                className="td-modal-input"
                value={planKey}
                onChange={(e) => setPlanKey(e.target.value)}
              >
                {PLAN_OPTIONS.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </div>
            <p className="tas2-muted scat-hint">
              Search supports partial course names and course codes.
              {catalogSearch.trim() && (
                <strong className="scat-found">
                  {" "}{availableCourses.length} {availableCourses.length === 1 ? "course" : "courses"} found
                </strong>
              )}
            </p>
            <div className="tas2-table-scroll">
              <table className="tas2-table">
                <thead>
                  <tr>
                    <th className="tas2-col-left">Course</th>
                    <th className="tas2-col-left">Course Codes</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {availableCourses.length > 0 ? (
                    availableCourses.map((course) => {
                      const codes = course.course_codes || [];
                      return (
                        <tr key={course.courseId || course.course_id}>
                          <td className="tas2-col-left">
                            <div className="tas2-subject">
                              <span className="tas2-subject-icon"><IoBookOutline /></span>
                              <div>
                                <div className="tas2-strong">{course.courseName || course.course_name}</div>
                                <div className="tas2-muted tas2-course-id">Course Content required after adding</div>
                              </div>
                            </div>
                          </td>
                          <td className="tas2-col-left">
                            {codes.length > 0 ? (
                              <div className="scat-codes">
                                {codes.map((cc) => (
                                  <div className="scat-code" key={cc.course_code_id}>
                                    <span className="scat-code-title"><IoTicketOutline /> {cc.course_code}</span>
                                    <span className="tas2-muted">
                                      {cc.institute}{cc.program ? ` · ${cc.program}` : ""}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="tas2-muted">No course code available</span>
                            )}
                          </td>
                          <td className="tas2-right">
                            <button
                              className="tas2-btn tas2-btn-primary tas2-btn-sm"
                              disabled={loading}
                              onClick={() => handleAddCourse(course.courseId || course.course_id)}
                            >
                              <IoAdd /> {loading ? "Adding..." : "Add"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} className="tas2-no-match">
                        {catalogSearch.trim() ? "No course found" : "No more courses available"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {myCourses.length > 0 ? (
          <div className="tas2-panel tas2-table-scroll">
            <table className="tas2-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th className="tas2-col-left">Course</th>
                  <th>Plan</th>
                  <th>Content</th>
                </tr>
              </thead>
              <tbody>
                {myCourses.map((course, index) => (
                  <tr key={course.courseId || course.course_id || index}>
                    <td className="tas2-muted">{index + 1}</td>
                    <td className="tas2-col-left">
                      <div className="tas2-subject">
                        <span className="tas2-subject-icon"><IoBookOutline /></span>
                        <span className="tas2-strong">{course.courseName || course.course_name}</span>
                      </div>
                    </td>
                    <td className="tas2-muted">
                      {course.selected_plan_type
                        ? `${course.selected_plan_type} - ${course.selected_duration_weeks} weeks, ${course.selected_classes_per_week}/week`
                        : "Not set"}
                    </td>
                    <td>
                      <button
                        className="tas2-btn tas2-btn-outline tas2-btn-sm"
                        onClick={() => openContentModal(course)}
                      >
                        <IoDocumentTextOutline /> View / Share Content
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="tas2-empty">
            <IoBookOutline />
            <p>No courses added yet — click Add Course to start.</p>
          </div>
        )}

        {contentCourse && (
          <div className="custom-modal-overlay" onClick={closeContentModal}>
            <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="td-modal-title">Course Content</h3>
              <p className="td-modal-subtitle">
                {contentCourse.courseName || contentCourse.course_name}
              </p>

              <label className="td-modal-label">Shared Files</label>
              {contentLoading ? (
                <p className="no-data">Loading...</p>
              ) : contentList.length > 0 ? (
                <div className="content-modal-list">
                  {contentList.map((item) => (
                    <div className="content-list-item" key={item.content_id}>
                      <p className="content-list-item-title">{item.title}</p>
                      {item.description && <p className="content-item-meta">{item.description}</p>}
                      <p className="content-item-meta">
                        {item.file_name} — {new Date(item.uploaded_date).toLocaleDateString()}
                      </p>
                      <a
                        className="content-item-link"
                        href={`${SERVER_BASE}${item.file_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open / Download
                      </a>
                      {/* [FRIEND-B1] */}
                      <ContentActions item={item} onChanged={() => fetchContent(contentCourse.courseId || contentCourse.course_id)} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-data">No files uploaded yet.</p>
              )}

              <label className="td-modal-label">Upload New File</label>
              <input
                type="text"
                placeholder="Title"
                className="td-modal-input"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                disabled={uploading}
              />
              <input
                type="text"
                placeholder="Description (optional)"
                className="td-modal-input"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                disabled={uploading}
              />
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="td-modal-input"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                disabled={uploading}
              />

              <div className="td-modal-actions">
                <button className="td-save-btn" onClick={handleUploadContent} disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload"}
                </button>
                <button className="td-cancel-btn" onClick={closeContentModal} disabled={uploading}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export default StudentAddCourses;