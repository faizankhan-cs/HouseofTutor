// [FRIEND-B2] stored notifications on the student and tutor notification pages
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function UpdatesList() {
  const [rows, setRows] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(() => {
    api.get("/Notification/my-notifications")
      .then((res) => {
        setRows(res.data.notifications);
        setUnread(res.data.unreadCount);
      })
      .catch((error) => console.error("Notifications error:", error));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [load]);

  const mark = async (path) => {
    try {
      await api.put(path);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to update the notification."));
    }
  };

  if (rows.length === 0) return null;

  return (
    <div className="bku-section">
      <div className="bku-section-head">
        <h3 className="bku-section-title">Updates</h3>
        <span className="bku-count">{unread}</span>
        {unread > 0 && (
          <button className="tdc-btn" onClick={() => mark("/Notification/mark-all-read")}>Mark all read</button>
        )}
      </div>
      <div className="tdc-table-wrap bku-wrap" style={{ maxHeight: 340, overflowY: "auto" }}>
        <table className="tdc-table">
          <thead>
            <tr>
              <th>Date</th>
              <th className="tdc-col-left">Title</th>
              <th className="tdc-col-left">Message</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.notificationId}>
                <td className="tdc-nowrap">
                  {new Date(n.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className={n.isRead ? "tdc-col-left" : "tdc-col-left tdc-strong"}>{n.title}</td>
                <td className="tdc-col-left">{n.message}</td>
                <td className="tdc-nowrap">
                  {!n.isRead && (
                    <button className="tdc-btn tdc-btn-primary" onClick={() => mark(`/Notification/mark-read/${n.notificationId}`)}>
                      Mark read
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UpdatesList;
