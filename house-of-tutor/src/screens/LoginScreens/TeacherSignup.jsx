import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_LOGIN } from "../../assets/config"; 
import "../../App.css";
import {
  FaUser, FaIdCard, FaPhone, FaEnvelope, FaLock, FaEye, FaEyeSlash, 
  FaFileAlt, FaRegCircle, FaUserTie,
} from "react-icons/fa";

function TeacherSignup({ onAlreadyHaveAccount }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    cnic: "",
    qualification: "",
    radius: "",
    experience: "",
    password: "",
    confirmPassword: "",
    role: "Tutor" 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleRegister = async () => {
    // 1. Strict Validation - Check if ALL fields are filled
    const requiredFields = [
      "fullName", "email", "phone", "cnic", 
      "qualification", "radius", "experience", 
      "password", "confirmPassword"
    ];
    
    // Check for empty values or just spaces
    const isAnyFieldEmpty = requiredFields.some(
      (field) => !formData[field] || formData[field].toString().trim() === ""
    );

    if (isAnyFieldEmpty) {
      alert("Please fill in ALL fields. All information is mandatory for Teacher Registration.");
      return;
    }

    // 2. Password Match Validation
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // 3. Radius Validation (Make sure it's a positive number)
    if (parseFloat(formData.radius) <= 0) {
      alert("Teaching radius must be greater than 0 km.");
      return;
    }

    try {
      // 4. API Call
      const response = await axios.post(`${API_LOGIN}/register`, {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        cnic: formData.cnic,
        password: formData.password,
        role: "Tutor",
        qualification: formData.qualification,
        experience: formData.experience,
        radius: formData.radius
      });

      const userId = response.data.userId;

      if (userId) {
        alert("Registration Successful! Now pin your teaching location.");
        navigate("/pinlocation", { state: { userId: userId } });
      } else {
        alert("Teacher Registered Successfully!");
        navigate("/pinlocation", { state: { userEmail: formData.email } });
      }

    } catch (error) {
      console.error("Teacher Signup Error:", error);
      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card-teacher">
        <div className="signup-logo">
          <img src="/House of Tutor.png" alt="House of Tutor Logo" />
        </div>

        <h2 className="signup-title">Teacher Registration</h2>

        {/* Name, CNIC, Phone, Email */}
        <div className="signup-input-group">
          <FaUser className="signup-input-icon" />
          <input name="fullName" type="text" placeholder="Full Name" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaIdCard className="signup-input-icon" />
          <input name="cnic" type="text" placeholder="CNIC" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaPhone className="signup-input-icon" />
          <input name="phone" type="tel" placeholder="Phone Number" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaEnvelope className="signup-input-icon" />
          <input name="email" type="email" placeholder="E-Mail" className="signup-input" onChange={handleChange} />
        </div>

        {/* Teacher Specific Fields */}
        <div className="signup-input-group">
          <FaFileAlt className="signup-input-icon" />
          <input name="qualification" type="text" placeholder="Qualification" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaRegCircle className="signup-input-icon" />
          <input name="radius" type="number" placeholder="Teaching Radius (km)" className="signup-input" onChange={handleChange} />
        </div>

        <div className="signup-input-group">
          <FaUserTie className="signup-input-icon" />
          <input name="experience" type="text" placeholder="Experience (Years)" className="signup-input" onChange={handleChange} />
        </div>

        {/* Password Fields */}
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
          <input
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            className="signup-input"
            onChange={handleChange}
          />
          <span className="signup-eye-icon" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
            {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
          </span>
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

export default TeacherSignup;