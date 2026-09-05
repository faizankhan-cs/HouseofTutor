import React, { useState } from "react";
import axios from "axios";
import { API_LOGIN } from "../../assets/config";
import "../../App.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function ForgotPassword({ onBack }) {
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // States for input values
  const [email, setEmail] = useState(""); // User ko apni email deni hogi identify karne ke liye
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = async () => {
    // 1. Basic Validations
    if (!email || !oldPassword || !newPassword || !confirmPassword) {
      alert("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match!");
      return;
    }

    try {
      // 2. API Call to AuthController
      // Aapke backend mein 'change-password' ka endpoint hona chahiye
      const response = await axios.post(`${API_LOGIN}/change-password`, {
        email: email,
        oldPassword: oldPassword,
        newPassword: newPassword,
      });

      if (response.status === 200) {
        alert("Password updated successfully!");
        onBack(); // Wapas login page par bhejne ke liye
      }
    } catch (error) {
      console.error("Error changing password:", error);
      alert(error.response?.data?.message || "Failed to update password. Check your old password.");
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <div className="forgot-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>

        <h2 className="forgot-title">Change Password</h2>

        {/* Email Field (To identify user) */}
        <div className="forgot-field-row">
          <label className="forgot-label">Email Address</label>
          <div className="forgot-input-group">
            <input
              type="email"
              placeholder="Enter your email"
              className="forgot-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Old Password */}
        <div className="forgot-field-row">
          <label className="forgot-label">Old Password</label>
          <div className="forgot-input-group">
            <input
              type={showOld ? "text" : "password"}
              placeholder="Old Password"
              className="forgot-input"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <span className="forgot-eye-icon" onClick={() => setShowOld(!showOld)}>
              {showOld ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        {/* New Password */}
        <div className="forgot-field-row">
          <label className="forgot-label">New Password</label>
          <div className="forgot-input-group">
            <input
              type={showNew ? "text" : "password"}
              placeholder="New Password"
              className="forgot-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <span className="forgot-eye-icon" onClick={() => setShowNew(!showNew)}>
              {showNew ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        {/* Confirm New Password */}
        <div className="forgot-field-row">
          <label className="forgot-label">Confirm Password</label>
          <div className="forgot-input-group">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm Password"
              className="forgot-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <span className="forgot-eye-icon" onClick={() => setShowConfirm(!showConfirm)}>
              {showConfirm ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        <button className="forgot-btn" onClick={handleChangePassword}>
          Change Password
        </button>

        <p className="forgot-login-link" onClick={onBack} style={{ cursor: "pointer", marginTop: "15px", color: "#008080", textAlign: "center" }}>
          Back to Login
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;