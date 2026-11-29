import API_BASE_URL from "../apiConfig";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaUserEdit,
  FaHeart,
  FaSearch,
  FaTrash,
} from "react-icons/fa";
import "./BuyerDashboard.css";

const BuyerDashboard = () => {
  const [user, setUser] = useState(null);
  const [savedProperties, setSavedProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token) {
      window.location.href = "/";
      return;
    }

    if (role !== "buyer") {
      window.location.href = "/seller-dashboard";
      return;
    }

    const fetchData = async () => {
      try {
        const userRes = await axios.get(`${API_BASE_URL}/api/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(userRes.data.user);

        const saved = JSON.parse(
          localStorage.getItem("savedProperties") || "[]",
        );

        setSavedProperties(saved);

        const inquiryRes = await axios.get(
          `${API_BASE_URL}/api/buyer/inquiries`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        setInquiries(inquiryRes.data);
      } catch (error) {
        console.error("Error fetching buyer dashboard:", error);

        localStorage.removeItem("token");
        window.location.href = "/";
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/";
  };

  const removeSaved = (id) => {
    const updated = savedProperties.filter((p) => p._id !== id);

    setSavedProperties(updated);
    localStorage.setItem("savedProperties", JSON.stringify(updated));
  };

  if (loading) {
    return <div className="buyer-loading">Loading...</div>;
  }

  return (
    <div className="buyer-page">
      {/* Header */}
      <header className="buyer-header">
        <div className="buyer-header-container">
          <div className="buyer-brand">
            <FaSearch className="buyer-brand-icon" />
            <span>Buyer Dashboard</span>
          </div>

          {user && (
            <div className="buyer-dropdown-wrap">
              <FaUserCircle
                onClick={() => setDropdownVisible(!dropdownVisible)}
                className="buyer-user-icon"
              />

              {dropdownVisible && (
                <div className="buyer-dropdown">
                  <Link
                    to="/update-profile"
                    onClick={() => setDropdownVisible(false)}
                  >
                    <FaUserEdit /> Update Profile
                  </Link>

                  <button onClick={handleLogout}>
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="buyer-main">
        {/* Welcome Banner */}
        <div className="buyer-welcome">
          <div>
            <h1>Welcome back, {user?.username}!</h1>
            <p>Find your dream property today.</p>
          </div>

          <Link to="/properties" className="buyer-browse-btn">
            <FaSearch /> Browse Properties
          </Link>
        </div>

        {/* Dashboard Statistics */}
        <div className="buyer-stats">
          <div className="buyer-stat-card">
            <span className="buyer-stat-number">{savedProperties.length}</span>
            <span className="buyer-stat-label">Saved Properties</span>
          </div>

          <div className="buyer-stat-card">
            <span className="buyer-stat-number">{inquiries.length}</span>
            <span className="buyer-stat-label">Total Inquiries</span>
          </div>

          <div className="buyer-stat-card">
            <span className="buyer-stat-number">
              {inquiries.filter((item) => item.status === "New").length}
            </span>
            <span className="buyer-stat-label">New Inquiries</span>
          </div>

          <div className="buyer-stat-card">
            <span className="buyer-stat-number">
              {inquiries.filter((item) => item.status === "Contacted").length}
            </span>
            <span className="buyer-stat-label">Contacted</span>
          </div>

          <div className="buyer-stat-card">
            <span className="buyer-stat-number">
              {inquiries.filter((item) => item.status === "Closed").length}
            </span>
            <span className="buyer-stat-label">Closed Inquiries</span>
          </div>
        </div>

        {/* Saved Properties */}
        <section className="buyer-saved-section">
          <h2>
            <FaHeart className="buyer-heart-icon" />
            Saved Properties
          </h2>

          {savedProperties.length === 0 ? (
            <div className="buyer-empty">
              <FaHeart className="buyer-empty-icon" />
              <p>No saved properties yet.</p>

              <Link to="/properties" className="buyer-browse-btn">
                <FaSearch /> Browse Properties
              </Link>
            </div>
          ) : (
            <div className="buyer-properties-grid">
              {savedProperties.map((property) => (
                <div key={property._id} className="buyer-property-card">
                  {property.images && property.images.length > 0 && (
                    <img
                      src={
                        property.images[0].startsWith("http")
                          ? property.images[0]
                          : `${API_BASE_URL}${property.images[0]}`
                      }
                      alt={property.name}
                      className="buyer-property-img"
                    />
                  )}

                  <div className="buyer-property-info">
                    <h4>{property.name}</h4>

                    <p className="buyer-property-price">
                      ₹{Number(property.price).toLocaleString("en-IN")}
                    </p>

                    <p className="buyer-property-location">
                      {property.city}, {property.state}
                    </p>

                    <div className="buyer-property-actions">
                      <Link
                        to={`/property/${property._id}`}
                        className="buyer-btn-view"
                      >
                        View Details
                      </Link>

                      <button
                        onClick={() => removeSaved(property._id)}
                        className="buyer-btn-remove"
                      >
                        <FaTrash /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Inquiries */}
        <section className="buyer-inquiries-section">
          <h2>
            <FaSearch className="buyer-inquiry-icon" />
            My Inquiries
          </h2>

          {inquiries.length === 0 ? (
            <div className="buyer-empty">
              <FaSearch className="buyer-empty-icon" />
              <p>You haven't sent any property inquiries yet.</p>

              <Link to="/properties" className="buyer-browse-btn">
                <FaSearch /> Browse Properties
              </Link>
            </div>
          ) : (
            <div className="buyer-inquiries-grid">
              {inquiries.map((inquiry) => (
                <div className="buyer-inquiry-card" key={inquiry._id}>
                  <div className="buyer-inquiry-header">
                    {inquiry.property?.images?.length > 0 && (
                      <img
                        src={
                          inquiry.property.images[0].startsWith("http")
                            ? inquiry.property.images[0]
                            : `${API_BASE_URL}${inquiry.property.images[0]}`
                        }
                        alt={inquiry.property.name}
                        className="buyer-inquiry-img"
                      />
                    )}
                    <h3>{inquiry.property?.name || "Property Unavailable"}</h3>

                    <span
                      className={`buyer-inquiry-status status-${(
                        inquiry.status || "New"
                      ).toLowerCase()}`}
                    >
                      {inquiry.status || "New"}
                    </span>
                  </div>

                  {inquiry.property && (
                    <>
                      <p className="buyer-inquiry-location">
                        {inquiry.property.city}, {inquiry.property.state}
                      </p>

                      <p className="buyer-inquiry-price">
                        ₹
                        {Number(inquiry.property.price).toLocaleString("en-IN")}
                      </p>

                      <Link
                        to={`/property/${inquiry.property._id}`}
                        className="buyer-inquiry-view"
                      >
                        View Property
                      </Link>
                    </>
                  )}

                  <div className="buyer-inquiry-message">
                    <strong>Your Message:</strong>
                    <p>{inquiry.message}</p>
                  </div>

                  <div className="buyer-inquiry-contact">
                    <p>
                      <strong>Your Mobile:</strong> {inquiry.phone}
                    </p>

                    {inquiry.email && (
                      <p>
                        <strong>Your Email:</strong> {inquiry.email}
                      </p>
                    )}
                  </div>

                  <p className="buyer-inquiry-date">
                    Submitted:{" "}
                    {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default BuyerDashboard;
