// [FRIEND-B3] tutor's account, transaction reference and screenshot inside the pay dialogs
import React, { useEffect, useState } from "react";
import api from "./friendApi";

function PayProofFields({ feeId, reference, onReference, onFile }) {
  const [account, setAccount] = useState(null);

  useEffect(() => {
    api.get("/Payments/fees")
      .then((res) => setAccount(res.data.fees.find((f) => f.feeId === feeId)?.account || null))
      .catch((error) => console.error("Account error:", error));
  }, [feeId]);

  return (
    <>
      <p className="scl-modal-subtitle">
        {account
          ? `Pay to ${account.bankName} · ${account.accountHolderName} · ${account.accountNumber}`
          : "The tutor has not added a payment account yet."}
      </p>
      <label className="td-modal-label">Transaction reference (optional)</label>
      <input className="td-modal-input" maxLength={100} value={reference} onChange={(e) => onReference(e.target.value)} />
      <label className="td-modal-label">Payment screenshot</label>
      <input className="td-modal-input" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => onFile(e.target.files[0] || null)} />
    </>
  );
}

export default PayProofFields;
