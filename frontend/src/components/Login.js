import API_BASE_URL from "../apiConfig";
import React, { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/login`,
        { email: formData.email, password: formData.password }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userId", response.data.user._id);

      // If the user came from a protected action,
      // return them to the original page.
      const redirectTo = location.state?.from;

      if (redirectTo) {
        navigate(redirectTo, { replace: true });
        return;
      }

      // Normal role-based redirect
      const role = response.data.role;

      if (role === "seller") {
        navigate("/seller-dashboard", { replace: true });
      } else if (role === "buyer") {
        navigate("/buyer-dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      console.error("Login Error:", error.response?.data);
      setError("Invalid email or password");
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        {error && <p className="error-message">{error}</p>}

        <h1>Login Form</h1>
        <p>Sign in to your SmartEstate account</p>

        <input
          type="email"
          name="email"
          placeholder="Email"
          autoComplete="username"
          required
          className="login-input"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          required
          className="login-input"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" className="login-button">
          Login
        </button>

        <p className="login-links">
          <Link to="/forgot-password">Forgot Password?</Link>
        </p>

        <p className="login-links">
          New User? <Link to="/signup">Sign Up</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
