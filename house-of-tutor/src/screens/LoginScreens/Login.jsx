import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; 
import { FaUser, FaLock, FaEyeSlash, FaEye } from "react-icons/fa";
import { API_LOGIN } from "../../assets/config";
import RestoreAppeal from "../../components/RestoreAppeal"; // [FRIEND-B5]

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [appeal, setAppeal] = useState(null); // [FRIEND-B5]

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API_LOGIN}/login`, { 
        email: email, 
        password: password 
      });
      
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userRole", response.data.role);
        
        // Fix: Ensure studentId is explicitly stored even if backend sends it as 'id'
        const userPayload = {
          ...response.data,
          studentId: response.data.studentId || response.data.id || response.data.userId
        };
        localStorage.setItem("userData", JSON.stringify(userPayload));

        alert(`Welcome ${response.data.fullName || "User"}!`);

        const role = response.data.role;
        if (role === "Tutor") {
          navigate("/tutor-dashboard");
        } else if (role === "Student") {
          navigate("/student-dashboard");
        } else if (role === "Admin") {
          navigate("/admin-dashboard");
        } else if (role === "Parent") {
          navigate("/parent-dashboard");
        }
      }
    } catch (err) {
      console.error("Login Error:", err);
      // [FRIEND-B5] a blocked account can ask to be restored
      if (err.response?.status === 403 && /blocked/i.test(err.response.data?.message || "")) {
        setAppeal({ email, password });
      } else {
        alert(err.response?.data?.message || "Invalid Credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel">
        <img className="auth-brand-logo" src="/House of Tutor.png" alt="Logo" />
        <h1 className="auth-brand-title">House of Tutor</h1>
        <p className="auth-brand-subtitle">
          Connect with qualified tutors, manage your schedule, and elevate your learning experience — all in one place.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-card login-card">
          <h2 className="login-title">Welcome Back</h2>
          <p className="login-subtitle">Sign in to manage your tutoring sessions &amp; schedule</p>

          <form onSubmit={handleLogin} style={{ width: "100%" }}>
            <label className="login-field-label">Email or CNIC</label>
            <div className="login-input-group">
              <FaUser className="login-input-icon" />
              <input
                type="text"
                placeholder="name@example.com"
                className="login-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label className="login-field-label">Password</label>
            <div className="login-input-group">
              <FaLock className="login-input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="login-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span className="login-eye-icon" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Logging in..." : "Sign In"}
            </button>
          </form>

          <div className="login-spacer" style={{ marginTop: "8px" }}></div>
          <button className="login-create-btn" onClick={() => navigate("/roleselect")}>
            Create new account
          </button>
        </div>
      </div>
      {appeal && <RestoreAppeal {...appeal} onClose={() => setAppeal(null)} />}
    </div>
  );
}

export default Login;