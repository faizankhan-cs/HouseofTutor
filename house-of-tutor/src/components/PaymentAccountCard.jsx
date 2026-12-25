// [FRIEND-B3] the account students pay this tutor into
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

const EMPTY = { bankName: "", accountHolderName: "", accountNumber: "", accountType: "Bank" };

function PaymentAccountCard() {
  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);
  const [open, setOpen] = useState(false);

  const load = () =>
    api.get("/Payments/account")
      .then((res) => setSaved(res.data.account))
      .catch((error) => console.error("Account error:", error));

  useEffect(() => {
    load();
  }, []);

  const edit = () => {
    setForm(saved ? { ...EMPTY, ...saved } : EMPTY);
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put("/Payments/account", form);
      alert(res.data.message);
      setOpen(false);
      load();
    } catch (error) {
      alert(errorText(error, "Failed to save the account."));
    }
  };

  const field = (key, label) => (
    <div>
      <label className="td-modal-label">{label}</label>
      <input className="td-modal-input" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );

  return (
    <div className="bku-section">
      <div className="bku-section-head">
        <h3 className="bku-section-title">Payment account</h3>
        <span>{saved ? `${saved.bankName} · ${saved.accountHolderName} · ${saved.accountNumber}` : "Not added yet"}</span>
        <button className="tdc-btn tdc-btn-primary" onClick={edit}>{saved ? "Change" : "Add account"}</button>
      </div>
      {open && (
        <div className="td-modal-overlay" onClick={() => setOpen(false)}>
          <form className="td-modal-box" style={{ textAlign: "left" }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3 className="td-modal-title">Payment account</h3>
            <label className="td-modal-label">Type</label>
            <select className="td-modal-input" value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
              <option value="Bank">Bank</option>
              <option value="MobileWallet">Mobile wallet</option>
            </select>
            {field("bankName", "Bank / wallet name")}
            {field("accountHolderName", "Account holder name")}
            {field("accountNumber", "Account number")}
            <div className="td-modal-actions">
              <button type="button" className="td-cancel-btn" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="td-save-btn">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default PaymentAccountCard;
