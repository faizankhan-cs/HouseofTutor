import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  IoPeopleOutline, IoMailOutline, IoCallOutline, IoIdCardOutline, IoChevronForward,
} from "react-icons/io5";
import ParentLayout from "../../components/ParentLayout";
import Announcements from "../../components/Announcements"; // [TASK-20]
import { API_PARENT } from "../../assets/config";

function ParentDashboard({ onNavigate }) {
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/my-children`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChildren(response.data || []);
    } catch (error) {
      console.error("Fetch children error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <ParentLayout currentScreen="parentdashboard" onNavigate={onNavigate}>
      <Announcements />
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">My Children</h2>
          <p className="tdc-subtitle">Select a child profile to view academic details and metrics</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {children.length} {children.length === 1 ? "child" : "children"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>Loading profiles...</p>
        </div>
      ) : children.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Child</th>
                <th>Email</th>
                <th>Phone</th>
                <th>CNIC</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {children.map((child) => (
                <tr
                  key={child.studentId}
                  className="tso-row"
                  onClick={() => navigate(`/parent-child-profile/${child.studentId}`)}
                >
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(child.fullName)}</div>
                      <div>
                        <div className="tdc-name">{child.fullName}</div>
                        <div className="tas2-muted tsf-sub">Student</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="tas2-institute"><IoMailOutline /> {child.email || "N/A"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tas2-institute"><IoCallOutline /> {child.phone || "Not provided"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tas2-institute"><IoIdCardOutline /> {child.cnic || "N/A"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <div className="tdc-actions">
                      <button className="tdc-btn tdc-btn-primary" type="button">
                        View Details <IoChevronForward />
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
          <IoPeopleOutline />
          <p>There are no student profiles currently connected to your parent account.</p>
        </div>
      )}
    </ParentLayout>
  );
}

export default ParentDashboard;
