import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_LOGIN } from "../../assets/config"; 
import "../../App.css";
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
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>

        <h2 className="signup-title">Student Registration</h2>

        <div className="signup-input-group">
          <FaUser className="signup-input-icon" />
          <input name="fullName" type="text" placeholder="Full Name" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaIdCard className="signup-input-icon" />
          <input name="cnic" type="text" placeholder="CNIC" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaUserFriends className="signup-input-icon" />
          <input name="fatherCnic" type="text" placeholder="Father's CNIC" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaPhone className="signup-input-icon" />
          <input name="phone" type="tel" placeholder="Phone Number" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaEnvelope className="signup-input-icon" />
          <input name="email" type="email" placeholder="Email Address" className="signup-input" onChange={handleChange} />
        </div>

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

        <div className="signup-input-group">
          <FaLock className="signup-input-icon" />
          <input name="confirmPassword" type="password" placeholder="Confirm Password" className="signup-input" onChange={handleChange} />
        </div>

        <button className="signup-btn" onClick={handleRegister}>
          Submit & Set Location
        </button>

        <p className="signup-login-link" onClick={onAlreadyHaveAccount}>
          Already have an account? Login
        </p>
      </div>
    </div>
  );
}

export default StudentSignup;