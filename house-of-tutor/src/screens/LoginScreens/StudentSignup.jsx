import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_LOGIN } from "../../assets/config"; 
import {
  FaUser, FaIdCard, FaUserFriends, FaPhone, FaEnvelope, FaLock, FaEye, FaEyeSlash,
} from "react-icons/fa";

function StudentSignup({ onAlreadyHaveAccount }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    cnic: "",
    fatherCnic: "",
    feeResponsibility: "",
    password: "",
    confirmPassword: "",
    role: "Student"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    // 1. Strict Validation - Check if any field is empty
    const requiredFields = ["fullName", "email", "phone", "cnic", "fatherCnic", "password", "confirmPassword"];
    
    // Check for empty strings or whitespace
    const isAnyFieldEmpty = requiredFields.some(field => !formData[field] || formData[field].trim() === "");

    if (isAnyFieldEmpty) {
      alert("Please fill in ALL fields. No field can be left blank.");
      return;
    }

    if (!formData.feeResponsibility) {
      alert("Please select who is responsible for paying the course fee.");
      return;
    }

    // 2. Password Match Validation
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // 3. Email Format Validation (Optional but recommended)
    if (!formData.email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }
    
    try {
      // API call starts here
      const response = await axios.post(`${API_LOGIN}/register`, {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        cnic: formData.cnic,
        FatherCNIC: formData.fatherCnic,
        feeResponsibility: formData.feeResponsibility,
        password: formData.password,
        role: formData.role
      });

      const userId = response.data.userId; 

      if (userId) {
        alert("Registration Successful! Now, please pin your location.");
        navigate("/pinlocation", { state: { userId: userId } });
      } else {
        alert("Account created successfully!");
        navigate("/pinlocation", { state: { userEmail: formData.email } });
      }

    } catch (error) {
      console.error("Signup Error:", error);
      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel">
        <img className="auth-brand-logo" src="/House of Tutor.png" alt="Logo" />
        <h1 className="auth-brand-title">Create Your Account</h1>
        <p className="auth-brand-subtitle">
          Fill in your details to get started as a student and connect with qualified tutors near you.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-card signup-card">
          <h2 className="signup-title">Create Your Account</h2>
          <p className="signup-subtitle">Fill in your details to get started as a student</p>

          <span className="signup-section-label">Personal Details</span>

          <label className="signup-field-label">Full Name</label>
          <div className="signup-input-group">
            <FaUser className="signup-input-icon" />
            <input name="fullName" type="text" placeholder="Enter Your Full Name" className="signup-input" onChange={handleChange} />
          </div>

          <label className="signup-field-label">CNIC</label>
          <div className="signup-input-group">
            <FaIdCard className="signup-input-icon" />
            <input name="cnic" type="text" placeholder="Enter Your CNIC" className="signup-input" onChange={handleChange} />
          </div>

          <label className="signup-field-label">Father's CNIC</label>
          <div className="signup-input-group">
            <FaUserFriends className="signup-input-icon" />
            <input name="fatherCnic" type="text" placeholder="Enter Father's CNIC" className="signup-input" onChange={handleChange} />
          </div>

          <label className="signup-field-label">Who Pays the Course Fee?</label>
          <div className="td-toggle-group">
            <button
              type="button"
              className={`td-toggle-btn ${formData.feeResponsibility === "ByMe" ? "td-toggle-active" : ""}`}
              onClick={() => setFormData({ ...formData, feeResponsibility: "ByMe" })}
            >
              By Me
            </button>
            <button
              type="button"
              className={`td-toggle-btn ${formData.feeResponsibility === "ByParent" ? "td-toggle-active" : ""}`}
              onClick={() => setFormData({ ...formData, feeResponsibility: "ByParent" })}
            >
              By Parent
            </button>
          </div>

          <label className="signup-field-label">Phone Number</label>
          <div className="signup-input-group">
            <FaPhone className="signup-input-icon" />
            <input name="phone" type="tel" placeholder="Enter Phone Number" className="signup-input" onChange={handleChange} />
          </div>

          <label className="signup-field-label">Email</label>
          <div className="signup-input-group">
            <FaEnvelope className="signup-input-icon" />
            <input name="email" type="email" placeholder="Enter Email" className="signup-input" onChange={handleChange} />
          </div>

          <span className="signup-section-label">Security</span>

          <label className="signup-field-label">Password</label>
          <div className="signup-input-group">
            <FaLock className="signup-input-icon" />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="signup-input"
              onChange={handleChange}
            />
            <span className="signup-eye-icon" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>

          <label className="signup-field-label">Confirm Password</label>
          <div className="signup-input-group">
            <FaLock className="signup-input-icon" />
            <input name="confirmPassword" type="password" placeholder="Confirm Password" className="signup-input" onChange={handleChange} />
          </div>

          <button className="signup-btn" onClick={handleRegister}>
            Register
          </button>

          <p className="signup-login-link" onClick={onAlreadyHaveAccount}>
            Already have an account? Log in
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentSignup;