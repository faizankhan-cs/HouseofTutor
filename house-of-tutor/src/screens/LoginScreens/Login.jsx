import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; 
import "../../App.css";
import { FaUser, FaLock, FaEyeSlash, FaEye } from "react-icons/fa";
import { API_LOGIN } from "../../assets/config";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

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
      alert(err.response?.data?.message || "Invalid Credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">
          <img src="/House of Tutor.png" alt="Logo" />
        </div>
        <h2 className="login-title">LOGIN</h2>
        <form onSubmit={handleLogin}>
          <div className="login-input-group">
            <FaUser className="login-input-icon" />
            <input
              type="email"
              placeholder="Enter Email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="login-input-group">
            <FaLock className="login-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter Password"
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
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <div className="login-spacer" style={{ marginTop: "20px" }}></div>
        <button className="login-create-btn" onClick={() => navigate("/roleselect")}>
          Create new account
        </button>        
      </div>
    </div>
  );
}

export default Login;