import React, { useEffect, useState } from "react";
import { IoTimeOutline, IoCalendarOutline, IoCheckmarkDoneCircle } from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

function StudentHistory({ onNavigate }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_STUDENT}/student-class-history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (result.success) {
        setHistory(result.data || []);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("reject") || s.includes("cancel")) return "tas2-grade tas2-grade-d";
    if (s.includes("pending") || s.includes("requested")) return "tas2-grade tas2-grade-c";
    return "tas2-grade tas2-grade-a";
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <StudentLayout currentScreen="studenthistory" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Class History</h2>
          <p className="tdc-subtitle">All the classes you have completed</p>
        </div>
        {!loading && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {history.length} {history.length === 1 ? "class" : "classes"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoCalendarOutline />
          <p>Loading your history...</p>
        </div>
      ) : history.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table tsf-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th className="tdc-col-left">Tutor</th>
                <th>Course</th>
                <th>Class Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.request_id}>
                  <td className="tdc-nowrap">
                    <div className="tdc-strong">{formatDate(item.class_date)}</div>
                    <div className="tas2-muted">{item.day}</div>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoTimeOutline /> {item.time || "N/A"}</span>
                  </td>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(item.tutor_name)}</div>
                      <span className="tdc-name">{item.tutor_name || "Unknown Tutor"}</span>
                    </div>
                  </td>
                  <td className="tdc-strong">{item.course_name}</td>
                  <td><span className="tdc-type">{item.request_type || "Normal"}</span></td>
                  <td>
                    {item.status && <span className={getStatusClass(item.status)}>{item.status}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoCheckmarkDoneCircle />
          <p>No completed classes yet.</p>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentHistory;
