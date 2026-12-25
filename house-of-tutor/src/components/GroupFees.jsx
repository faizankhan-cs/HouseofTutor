// [GROUPFEE] study group fees on the student and parent fee pages
import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

const money = (v) => "Rs. " + Number(v || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });

function GroupFees({ parent, studentId }) {
  const [data, setData] = useState({ fees: [], soFar: [] });
  const [paying, setPaying] = useState(null);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    api.get("/GroupFee/mine")
      .then((res) => setData(res.data))
      .catch((error) => console.error("Group fee error:", error));
  }, []);

  useEffect(load, [load]);

  const mine = (rows) => rows.filter((r) => !studentId || String(r.studentId) === String(studentId));
  const fees = mine(data.fees);
  const soFar = mine(data.soFar);
  if (fees.length === 0 && soFar.length === 0) return null;

  const open = (fee) => {
    setPaying(fee);
    setAmount(String(Math.round((fee.amount - fee.paid) * 100) / 100));
    setReference("");
    setFile(null);
  };

  const send = async () => {
    if (!(Number(amount) > 0)) return alert("Please enter a valid amount.");
    if (!file) return alert("Please attach the payment screenshot.");
    const body = new FormData();
    body.set("groupFeeId", paying.groupFeeId);
    body.set("amount", amount);
    body.set("transactionReference", reference);
    body.set("screenshot", file);
    try {
      setSending(true);
      const res = await api.post("/Payments/submit", body);
      alert(res.data.message);
      setPaying(null);
      load();
    } catch (error) {
      alert(errorText(error, "Payment failed."));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <h3 className="tsp-section">Study group fees</h3>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr>
              {parent && <th>Child</th>}
              <th>Group</th>
              <th>Course</th>
              <th>Sessions</th>
              <th>Fee</th>
              <th>Paid</th>
              <th className="tdc-th-actions">Status</th>
            </tr>
          </thead>
          <tbody>
            {soFar.map((f, i) => (
              <tr key={"s" + i}>
                {parent && <td>{f.student}</td>}
                <td>{f.group}</td>
                <td>{f.course}</td>
                <td>{f.sessions}</td>
                <td className="tdc-nowrap">{money(f.amount)}</td>
                <td>—</td>
                <td><span className="tas2-muted">So far — payable when the group ends</span></td>
              </tr>
            ))}
            {fees.map((f) => (
              <tr key={f.groupFeeId}>
                {parent && <td>{f.student}</td>}
                <td>{f.group}</td>
                <td>{f.course}</td>
                <td>{f.sessions}</td>
                <td className="tdc-nowrap">{money(f.amount)}</td>
                <td className="tdc-nowrap">{money(f.paid)}</td>
                <td>
                  {f.paid >= f.amount ? "Paid"
                    : f.awaiting ? "Waiting for tutor"
                    : f.canPay ? <button className="td-save-btn" onClick={() => open(f)}>Pay</button>
                    : <span className="tas2-muted">{parent ? "Paid by your child" : "Paid by your parent"}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paying && (
        <div className="custom-modal-overlay" onClick={() => !sending && setPaying(null)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Group fee · {paying.group}</h3>
            <p className="scl-modal-subtitle">Remaining: {money(paying.amount - paying.paid)}</p>
            <p className="scl-modal-subtitle">
              {paying.account
                ? `Pay to ${paying.account.bankName} · ${paying.account.accountHolderName} · ${paying.account.accountNumber}`
                : "The tutor has not added a payment account yet."}
            </p>
            <label className="td-modal-label">Amount</label>
            <input type="number" className="td-modal-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <label className="td-modal-label">Transaction reference (optional)</label>
            <input className="td-modal-input" maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} />
            <label className="td-modal-label">Payment screenshot</label>
            <input className="td-modal-input" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files[0] || null)} />
            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={send} disabled={sending}>{sending ? "Sending..." : "Send Payment"}</button>
              <button className="td-cancel-btn" onClick={() => setPaying(null)} disabled={sending}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default GroupFees;
