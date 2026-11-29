import API_BASE_URL from "../apiConfig";
import axios from "axios";
import React, { useState } from "react";
import "./ContactOwnerForm.css";
import { useNavigate, useLocation } from "react-router-dom";

const ContactOwnerForm = ({ property, onClose }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    // Validate Indian mobile number
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Validate email only when provided
    if (
      cleanEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        `${API_BASE_URL}/api/contact-owner`,
        {
          propertyId: property._id,
          name: name.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          message: message.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Your inquiry has been submitted successfully!");
      onClose();

    } catch (error) {
      console.error(
        "Error submitting inquiry:",
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");

        navigate("/login", {
          state: { from: location.pathname },
        });
        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to submit your inquiry. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <span className="close-button" onClick={onClose}>
          &times;
        </span>

        <h2>Contact Owner {property.contactName}</h2>

        <form onSubmit={handleSubmit}>
          <label>
            Your Name:
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={60}
            />
          </label>

          <label>
            Your Mobile Number:
            <input
              type="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="Enter 10-digit mobile number"
              inputMode="numeric"
              maxLength={10}
              required
            />
          </label>

          <label>
            Your Email (Optional):
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
            />
          </label>

          <label>
            Your Message:
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              maxLength={1000}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Send Inquiry"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ContactOwnerForm;
