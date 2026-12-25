// [FRIEND-B4] "Cancel class" button with the late-fee quote
import React, { useState } from "react";
import api, { errorText } from "./friendApi";

function CancelClassButton({ requestId, onSent }) {
  const [quote, setQuote] = useState(null);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);

  const open = async () => {
    try {
      const res = await api.get(`/ClassCancellation/quote/${requestId}`);
      setReason("");
      setQuote(res.data);
    } catch (error) {
      alert(errorText(error, "This class cannot be cancelled."));
    }
  };

  const send = async () => {
    try {
      setSending(true);
      const res = await api.post(`/ClassCancellation/request/${requestId}`, { reason: reason.trim() });
      alert(res.data.message);
      setQuote(null);
      onSent();
    } catch (error) {
      alert(errorText(error, "Failed to send the cancellation."));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button className="tdc-btn tdc-btn-danger" onClick={open}>Cancel class</button>
      {quote && (
        <div className="td-modal-overlay" onClick={() => !sending && setQuote(null)}>
          <div className="td-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="td-modal-title">Cancel class</h3>
            <p>
              {quote.isLate
                ? `This class is within ${quote.allowedHours} hours. A late fee of ${quote.currency} ${quote.cancellationFee} applies.`
                : "No cancellation fee applies."}
            </p>
            <label className="td-modal-label">Reason</label>
            <textarea className="td-modal-input" rows={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="td-modal-actions">
              <button className="td-cancel-btn" disabled={sending} onClick={() => setQuote(null)}>Back</button>
              <button className="td-save-btn" disabled={sending || reason.trim().length < 3} onClick={send}>
                {sending ? "Sending..." : "Send request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CancelClassButton;
