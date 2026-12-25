// [FRIEND-B5] shown when a blocked account tries to sign in
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function RestoreAppeal({ email, password, onClose }) {
  const [info, setInfo] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.post("/AccountRestore/appeal/status", { email, password })
      .then((res) => setInfo(res.data))
      .catch((error) => console.error("Appeal status error:", error));
  }, [email, password]);

  const send = async () => {
    try {
      const res = await api.post("/AccountRestore/appeal", { email, password, requestMessage: message });
      alert(res.data.message);
      onClose();
    } catch (error) {
      alert(errorText(error, "Failed to send the request."));
    }
  };

  if (!info) return null;
  const last = info.request;
  const pending = last?.requestStatus === "Pending";

  return (
    <div className="td-modal-overlay" onClick={onClose}>
      <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
        <h3 className="td-modal-title">Your account is blocked</h3>
        {last && <p>Last request: {last.requestStatus}{last.adminRemarks ? ` — ${last.adminRemarks}` : ""}</p>}
        {!pending && (
          <>
            <label className="td-modal-label">Ask the admin to restore it</label>
            <textarea className="td-modal-input" rows={4} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
          </>
        )}
        <div className="td-modal-actions">
          <button className="td-cancel-btn" onClick={onClose}>Close</button>
          {!pending && <button className="td-save-btn" onClick={send}>Send request</button>}
        </div>
      </div>
    </div>
  );
}

export default RestoreAppeal;
