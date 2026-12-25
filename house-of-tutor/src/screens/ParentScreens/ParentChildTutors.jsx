import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { IoSchoolOutline, IoMailOutline, IoCallOutline } from "react-icons/io5";
import ChildLayout from "../../components/ChildLayout";
import { API_PARENT } from "../../assets/config";
import ChildReplacements from "../../components/ChildReplacements"; // [MARYAM-M7]

function ParentChildTutors({ onNavigate }) {
  const { studentId } = useParams();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutors();
  }, [studentId]);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/child-tutors/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTutors(response.data || []);
    } catch (error) {
      console.error("Fetch tutors error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <ChildLayout studentId={studentId} currentScreen="childtutors" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Assigned Tutors</h2>
          <p className="tdc-subtitle">Tutors currently teaching your child</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {tutors.length} {tutors.length === 1 ? "tutor" : "tutors"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoSchoolOutline />
          <p>Loading tutors...</p>
        </div>
      ) : tutors.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Tutor</th>
                <th>Experience</th>
                <th>Radius</th>
                <th>Contact</th>
                <th>Courses</th>
              </tr>
            </thead>
            <tbody>
              {tutors.map((tutor, index) => (
                <tr key={index}>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(tutor.fullName)}</div>
                      <div>
                        <div className="tdc-name">{tutor.fullName}</div>
                        <div className="tas2-muted tsf-sub">{tutor.qualification || "Qualified Tutor"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="tdc-nowrap tdc-strong">
                    {tutor.experience ?? 0} {tutor.experience === 1 ? "Year" : "Years"}
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-type">{tutor.radius != null ? `${tutor.radius} km` : "Online"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <div className="pct-contact">
                      <span className="tas2-institute"><IoMailOutline /> {tutor.email || "N/A"}</span>
                      <span className="tas2-institute"><IoCallOutline /> {tutor.phone || "N/A"}</span>
                    </div>
                  </td>
                  <td>
                    <div className="pct-courses">
                      {(tutor.coursesTeaching || []).length > 0
                        ? tutor.coursesTeaching.map((c) => <span key={c} className="tdc-count">{c}</span>)
                        : <span className="tas2-muted">—</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoSchoolOutline />
          <p>No tutors assigned to this student yet.</p>
        </div>
      )}
      <ChildReplacements studentId={studentId} />
    </ChildLayout>
  );
}

export default ParentChildTutors;
