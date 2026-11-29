import API_BASE_URL from "../apiConfig";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaUserEdit,
  FaPlus,
  FaHome,
  FaEdit,
  FaEye,
  FaEnvelope,
  FaPhone,
  FaInbox,
} from "react-icons/fa";
import "./SellerDashboard.css";

const API = `${API_BASE_URL}/api`;

const SellerDashboard = () => {
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (!token) {
      window.location.href = "/";
      return;
    }

    if (role !== "seller") {
      window.location.href = "/buyer-dashboard";
      return;
    }

    const fetchData = async () => {
      try {
        const [userRes, propRes] = await Promise.all([
          axios.get(`${API}/dashboard`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API}/properties`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setUser(userRes.data.user);
        setProperties(propRes.data);
      } catch (error) {
        console.error("Error fetching dashboard:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          window.location.href = "/";
        }
      } finally {
        setLoading(false);
      }

      // Fetch seller inquiries separately
      try {
        const inquiryRes = await axios.get(
          `${API}/seller/inquiries`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setInquiries(inquiryRes.data);
      } catch (error) {
        console.error(
          "Error fetching inquiries:",
          error.response?.data || error.message
        );
      } finally {
        setInquiriesLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    window.location.href = "/";
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      const response = await axios.patch(
        `${API}/seller/inquiries/${inquiryId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInquiries((previousInquiries) =>
        previousInquiries.map((inquiry) =>
          inquiry._id === inquiryId
            ? { ...inquiry, status: response.data.inquiry.status }
            : inquiry
        )
      );
    } catch (error) {
      console.error(
        "Error updating inquiry status:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to update inquiry status."
      );
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return <div className="seller-loading">Loading...</div>;
  }

  return (
    <div className="seller-page">

      {/* Header */}
      <header className="seller-header">
        <div className="seller-header-container">
          <div className="seller-brand">
            <FaHome className="seller-brand-icon" />
            <span>Seller Dashboard</span>
          </div>

          <nav className="seller-nav">
            <Link to="/properties">All Properties</Link>
          </nav>

          {user && (
            <div className="seller-dropdown-wrap">
              <FaUserCircle
                onClick={() => setDropdownVisible(!dropdownVisible)}
                className="seller-user-icon"
              />

              {dropdownVisible && (
                <div className="seller-dropdown">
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
      <main className="seller-main">

        {/* Welcome Banner */}
        <div className="seller-welcome">
          <div>
            <h1>Welcome back, {user?.username}!</h1>
            <p>Manage your properties and buyer inquiries.</p>
          </div>

          <Link to="/create-property" className="seller-add-btn">
            <FaPlus /> Add New Property
          </Link>
        </div>

        {/* Stats */}
        <div className="seller-stats">
          <div className="seller-stat-card">
            <span className="seller-stat-number">
              {properties.length}
            </span>
            <span className="seller-stat-label">Total Listings</span>
          </div>

          <div className="seller-stat-card">
            <span className="seller-stat-number">
              {properties.filter((p) => p.status === "available").length}
            </span>
            <span className="seller-stat-label">Available</span>
          </div>

          <div className="seller-stat-card">
            <span className="seller-stat-number">
              {properties.filter((p) => p.status === "sold").length}
            </span>
            <span className="seller-stat-label">Sold</span>
          </div>

          <div className="seller-stat-card">
            <span className="seller-stat-number">
              {inquiries.length}
            </span>
            <span className="seller-stat-label">Total Inquiries</span>
          </div>

          <div className="seller-stat-card">
            <span className="seller-stat-number">
              {inquiries.filter((item) => item.status === "New").length}
            </span>
            <span className="seller-stat-label">New Inquiries</span>
          </div>
        </div>

        {/* Buyer Inquiries */}
        <section className="seller-inquiries-section">
          <div className="seller-section-heading">
            <h2>
              <FaInbox /> Buyer Inquiries
            </h2>
            <span>{inquiries.length} received</span>
          </div>

          {inquiriesLoading ? (
            <p className="seller-inquiry-empty">Loading inquiries...</p>
          ) : inquiries.length === 0 ? (
            <div className="seller-inquiry-empty">
              <FaInbox className="seller-empty-icon" />
              <p>No buyer inquiries received yet.</p>
            </div>
          ) : (
            <div className="seller-inquiries-grid">
              {inquiries.map((inquiry) => (
                <div
                  key={inquiry._id}
                  className="seller-inquiry-card"
                >
                  <div className="seller-inquiry-top">
                    <div>
                      <h3>{inquiry.name}</h3>
                      <p className="seller-inquiry-date">
                        {formatDate(inquiry.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`seller-inquiry-status status-${inquiry.status.toLowerCase()}`}
                    >
                      {inquiry.status}
                    </span>
                  </div>

                  <div className="seller-inquiry-property">
                    <strong>Property:</strong>{" "}
                    {inquiry.property?.name || "Property unavailable"}
                    {inquiry.property && (
                      <p>
                        {inquiry.property.city},{" "}
                        {inquiry.property.state}
                      </p>
                    )}
                  </div>

                  <div className="seller-inquiry-contact">
                    <p>
                      <FaPhone />
                      <a href={`tel:${inquiry.phone}`}>
                        {inquiry.phone}
                      </a>
                    </p>

                    {inquiry.email && (
                      <p>
                        <FaEnvelope />
                        <a href={`mailto:${inquiry.email}`}>
                          {inquiry.email}
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="seller-inquiry-message">
                    <strong>Message:</strong>
                    <p>{inquiry.message}</p>
                  </div>

                  <div className="seller-inquiry-footer">
                    <label htmlFor={`status-${inquiry._id}`}>
                      Inquiry Status:
                    </label>

                    <select
                      id={`status-${inquiry._id}`}
                      value={inquiry.status}
                      onChange={(e) =>
                        handleStatusChange(
                          inquiry._id,
                          e.target.value
                        )
                      }
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Properties */}
        <section className="seller-properties-section">
          <h2>My Properties</h2>

          {properties.length === 0 ? (
            <div className="seller-empty">
              <FaHome className="seller-empty-icon" />
              <p>No properties yet.</p>

              <Link to="/create-property" className="seller-add-btn">
                <FaPlus /> Create First Property
              </Link>
            </div>
          ) : (
            <div className="seller-properties-grid">
              {properties.map((property) => (
                <div
                  key={property._id}
                  className="seller-property-card"
                >
                  {property.images?.length > 0 && (
                    <img
                      src={
                          property.images[0].startsWith("http")
                            ? property.images[0]
                            : `${API_BASE_URL}${property.images[0]}`
                        }
                      alt={property.name}
                      className="seller-property-img"
                    />
                  )}

                  <div className="seller-property-info">
                    <h4>{property.name}</h4>

                    <p className="seller-property-price">
                      ₹{property.price}
                    </p>

                    <p className="seller-property-location">
                      {property.city}, {property.state}
                    </p>

                    {property.status && (
                      <span
                        className={`seller-status seller-status-${property.status}`}
                      >
                        {property.status}
                      </span>
                    )}

                    <div className="seller-property-actions">
                      <Link
                        to={`/property/${property._id}`}
                        className="seller-btn-view"
                      >
                        <FaEye /> View
                      </Link>

                      <Link
                        to={`/edit-property/${property._id}`}
                        className="seller-btn-edit"
                      >
                        <FaEdit /> Edit
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default SellerDashboard;
