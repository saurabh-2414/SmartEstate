import API_BASE_URL from "../apiConfig";
import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Signup.css";

const Signup = () => {
  const [formData, setFormData] = useState({
    username: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "buyer", // ✅ default role
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    if (formData.password.length < 8) {
      alert("Password must be at least 8 characters long");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await axios.post(
       `${API_BASE_URL}/api/signup`,
        formData,
      );
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.role); // ✅ save role

      // ✅ Redirect based on role
      if (response.data.role === "seller") {
        window.location.href = "/seller-dashboard";
      } else {
        window.location.href = "/buyer-dashboard";
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Signup failed");
    }
  };

  return (
    <div className="signup-container">
      <form onSubmit={handleSubmit} className="signup-form">
        <h1>Signup Form</h1>
        <input
          type="text"
          name="username"
          placeholder="Username"
          autoComplete="username"
          required
          onChange={handleChange}
          className="signup-input"
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          autoComplete="tel"
          required
          onChange={handleChange}
          className="signup-input"
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          autoComplete="email"
          required
          onChange={handleChange}
          className="signup-input"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          autoComplete="new-password"
          required
          onChange={handleChange}
          className="signup-input"
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          autoComplete="new-password"
          required
          onChange={handleChange}
          className="signup-input"
        />

        {/* ✅ Role dropdown */}
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="signup-input"
        >
          <option value="buyer">I am a Buyer</option>
          <option value="seller">I am a Seller</option>
        </select>

        <button type="submit" className="signup-button">
          Sign Up
        </button>
        <p className="signup-links">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
