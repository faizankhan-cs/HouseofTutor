// [TASK-20: Announcements] NEW COMPONENT - read-only notices for student, tutor and parent
import React, { useEffect, useState } from "react";
import axios from "axios";
import { SERVER_BASE } from "../assets/config";

function Announcements() {
  const [list, setList] = useState([]);

  useEffect(() => {
    axios
      .get(`${SERVER_BASE}/api/Announcement`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((res) => setList(res.data?.announcements || []))
      .catch((error) => console.error("Announcements load error:", error));
  }, []);

  if (list.length === 0) return null;

  return (
    <div style={{ marginBottom: 20 }}>
      <h3 className="att-section">Announcements</h3>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr>
              <th>Date</th>
              <th className="tdc-col-left">Title</th>
              <th className="tdc-col-left">Message</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.announcementId}>
                <td className="tdc-nowrap">{a.date}</td>
                <td className="tdc-col-left tdc-strong">{a.title}</td>
                <td className="tdc-col-left" style={{ whiteSpace: "pre-wrap" }}>{a.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Announcements;
