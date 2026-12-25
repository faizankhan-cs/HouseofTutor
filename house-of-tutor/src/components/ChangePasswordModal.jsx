// [TASK-19: Change password] NEW COMPONENT - sidebar link + modal, used by every layout
import React, { useState } from "react";
import axios from "axios";
import { IoKeyOutline } from "react-icons/io5";
import { API_LOGIN } from "../assets/config";

const empty = { oldPassword: "", newPassword: "", confirm: "" };

function ChangePasswordLink() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const close = () => {
    setOpen(false);
    setForm(empty);
  };

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword.trim().length < 8) {
      alert("The new password must be at least 8 characters, with a capital letter, a small letter, a number and a symbol.");
      return;
    }
    if (form.newPassword !== form.confirm) {
      alert("New password and confirm password do not match.");
      return;
    }
    try {
      setSaving(true);
      const res = await axios.post(
        `${API_LOGIN}/change-password`,
        { oldPassword: form.oldPassword, newPassword: form.newPassword },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      alert(res.data?.message || "Password changed.");
      close();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to change password.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    ["oldPassword", "Current password"],
    ["newPassword", "New password (8+ with A-Z, a-z, 0-9, symbol)"],
    ["confirm", "Confirm new password"],
  ];

  return (
    <>
      <div className="app-logout-link" style={{ color: "inherit" }} onClick={() => setOpen(true)}>
        <IoKeyOutline className="app-sidebar-icon" />
        Change password
      </div>

      {open && (
        <div className="td-modal-overlay" onClick={() => !saving && close()}>
          <form className="td-modal-box" style={{ color: "#1f2937", textAlign: "left" }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3 className="td-modal-title">Change password</h3>
            {fields.map(([name, label]) => (
              <React.Fragment key={name}>
                <label className="td-modal-label">{label}</label>
                <input className="td-modal-input" type="password" required maxLength={50} value={form[name]} onChange={set(name)} />
              </React.Fragment>
            ))}
            <div className="td-modal-actions">
              <button type="button" className="td-cancel-btn" disabled={saving} onClick={close}>Cancel</button>
              <button type="submit" className="td-save-btn" disabled={saving}>{saving ? "Saving..." : "Change"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default ChangePasswordLink;
