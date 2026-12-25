import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_LOGIN } from "../../assets/config"; 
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
    teachingMode: "",
    radius: "",
    teachOutsideRadius: false, // [MARYAM-M6]
    maximumExtendedRadius: "",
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
      "qualification", "experience",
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

    if (!formData.teachingMode) {
      alert("Please select your teaching mode (Visiting or Non-Visiting).");
      return;
    }

    // 2. Password Match Validation
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // 3. Radius Validation (only required for Visiting tutors)
    if (formData.teachingMode === "Visiting" && !(parseInt(formData.radius, 10) > 0)) {
      alert("Teaching radius must be a whole number greater than 0 km.");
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
        experience: Number.isNaN(parseInt(formData.experience, 10)) ? null : parseInt(formData.experience, 10),
        teachingMode: formData.teachingMode,
        radius: formData.teachingMode === "Visiting" ? parseInt(formData.radius, 10) : null,
        teachOutsideRadius: formData.teachingMode === "Visiting" && formData.teachOutsideRadius, // [MARYAM-M6]
        maximumExtendedRadius: formData.teachOutsideRadius ? Number(formData.maximumExtendedRadius) || null : null
      });

      const userId = response.data.userId;

      if (formData.teachingMode === "Visiting") {
        if (userId) {
          alert("Registration Successful! Now pin your teaching location.");
          navigate("/pinlocation", { state: { userId: userId } });
        } else {
          alert("Teacher Registered Successfully!");
          navigate("/pinlocation", { state: { userEmail: formData.email } });
        }
      } else {
        alert("Teacher Registered Successfully! You can now log in.");
        onAlreadyHaveAccount();
      }

    } catch (error) {
      console.error("Teacher Signup Error:", error);
      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel">
        <img className="auth-brand-logo" src="/House of Tutor.png" alt="Logo" />
        <h1 className="auth-brand-title">Create Your Account</h1>
        <p className="auth-brand-subtitle">
          Share your expertise, set your own schedule, and connect with motivated students nearby.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-card signup-card-teacher">
          <h2 className="signup-title">Create Your Account</h2>
          <p className="signup-subtitle">Fill in your details to get started as a tutor</p>

          <span className="signup-section-label">Personal Details</span>

          <div className="signup-field-row">
            <div>
              <label className="signup-field-label">Full Name</label>
              <div className="signup-input-group">
                <FaUser className="signup-input-icon" />
                <input name="fullName" type="text" placeholder="Enter Your Full Name" className="signup-input" onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="signup-field-label">CNIC</label>
              <div className="signup-input-group">
                <FaIdCard className="signup-input-icon" />
                <input name="cnic" type="text" placeholder="Enter Your CNIC" className="signup-input" onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="signup-field-row">
            <div>
              <label className="signup-field-label">Phone Number</label>
              <div className="signup-input-group">
                <FaPhone className="signup-input-icon" />
                <input name="phone" type="tel" placeholder="Enter Phone Number" className="signup-input" onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="signup-field-label">Email</label>
              <div className="signup-input-group">
                <FaEnvelope className="signup-input-icon" />
                <input name="email" type="email" placeholder="Enter Email" className="signup-input" onChange={handleChange} />
              </div>
            </div>
          </div>

          <span className="signup-section-label">Teaching Details</span>

          <div className="signup-field-row">
            <div>
              <label className="signup-field-label">Qualification</label>
              <div className="signup-input-group">
                <FaFileAlt className="signup-input-icon" />
                <input name="qualification" type="text" placeholder="e.g. MSc Computer Science" className="signup-input" onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="signup-field-label">Experience (Years)</label>
              <div className="signup-input-group">
                <FaUserTie className="signup-input-icon" />
                <input name="experience" type="text" placeholder="e.g. 3" className="signup-input" onChange={handleChange} />
              </div>
            </div>
          </div>

          <label className="signup-field-label">Teaching Mode</label>
          <div className="td-toggle-group">
            <button
              type="button"
              className={`td-toggle-btn ${formData.teachingMode === "Visiting" ? "td-toggle-active" : ""}`}
              onClick={() => setFormData({ ...formData, teachingMode: "Visiting" })}
            >
              Visiting
            </button>
            <button
              type="button"
              className={`td-toggle-btn ${formData.teachingMode === "Non-Visiting" ? "td-toggle-active" : ""}`}
              onClick={() => setFormData({ ...formData, teachingMode: "Non-Visiting", radius: "" })}
            >
              Non-Visiting
            </button>
          </div>

          {formData.teachingMode === "Visiting" && (
            <>
              <label className="signup-field-label">Teaching Radius (km)</label>
              <div className="signup-input-group">
                <FaRegCircle className="signup-input-icon" />
                <input name="radius" type="number" placeholder="e.g. 10" className="signup-input" value={formData.radius} onChange={handleChange} />
              </div>
              {/* [MARYAM-M6] */}
              <label className="signup-field-label">
                <input type="checkbox" checked={formData.teachOutsideRadius}
                  onChange={(e) => setFormData({ ...formData, teachOutsideRadius: e.target.checked })} />{" "}
                I also teach outside my radius (double fee)
              </label>
              {formData.teachOutsideRadius && (
                <div className="signup-input-group">
                  <FaRegCircle className="signup-input-icon" />
                  <input name="maximumExtendedRadius" type="number" placeholder="Maximum extended radius (km)" className="signup-input"
                    value={formData.maximumExtendedRadius} onChange={handleChange} />
                </div>
              )}
            </>
          )}

          <span className="signup-section-label">Security</span>

          <div className="signup-field-row">
            <div>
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
            </div>
            <div>
              <label className="signup-field-label">Confirm Password</label>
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
            </div>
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

export default TeacherSignup;