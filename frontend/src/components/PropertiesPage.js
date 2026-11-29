import API_BASE_URL from "../apiConfig";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PropertyCard from "./PropertyCard";
import "./PropertiesPage.css";
import videoSrc from "./images/vd.mp4";
import defaultImage from './images/img.jpg';


const PropertiesPage = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredProperties, setFilteredProperties] = useState([]);

  // New state for external listings
  const [externalProperties, setExternalProperties] = useState([]);
  const [externalLoading, setExternalLoading] = useState(true);
  const [externalError, setExternalError] = useState("");

  // Fetch SmartEstate properties (existing functionality)
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/properties`
        );

        setProperties(response.data);
        setFilteredProperties(response.data);
      } catch (error) {
        console.error("Error fetching SmartEstate properties:", error);
      }
    };

    fetchProperties();
  }, []);

  // Fetch external properties through your backend
  useEffect(() => {
    const fetchExternalProperties = async () => {
      try {
        setExternalLoading(true);
        setExternalError("");

        const response = await axios.get(
           `${API_BASE_URL}/api/external-properties`,
        );

        const listings = Array.isArray(response.data)
          ? response.data
          : response.data.results;

        setExternalProperties(Array.isArray(listings) ? listings : []);
      } catch (error) {
        console.error(
          "Error fetching external properties:",
          error.response?.data || error.message,
        );

        setExternalError("Explore listings are temporarily unavailable.");
      } finally {
        setExternalLoading(false);
      }
    };

    fetchExternalProperties();
  }, []);

  // Existing SmartEstate search functionality
  useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();

    const results = properties.filter((property) => {
      return (
        (property.name &&
          property.name.toLowerCase().includes(lowercasedQuery)) ||
        (property.price &&
          property.price.toString().includes(lowercasedQuery)) ||
        (property.address &&
          property.address.toLowerCase().includes(lowercasedQuery)) ||
        (property.city &&
          property.city.toLowerCase().includes(lowercasedQuery)) ||
        (property.state &&
          property.state.toLowerCase().includes(lowercasedQuery))
      );
    });

    setFilteredProperties(results);
  }, [searchQuery, properties]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Format external property prices
  const formatExternalPrice = (property) => {
    const price = property.original_price;

    if (price != null && property.original_currency === "INR") {
      return `₹${Number(price).toLocaleString("en-IN")}`;
    }

    if (price != null) {
      return `${property.original_currency || ""} ${Number(
        price,
      ).toLocaleString()}`.trim();
    }

    return "Price on request";
  };

  // External listing image URL helper
  const getExternalImage = (property) => {
  const image = property.images?.[0];

  if (!image || typeof image !== 'string') {
    return defaultImage;
  }

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  return `https://untera.io${
    image.startsWith('/') ? image : `/${image}`
  }`;
};

  return (
    <div className="properties-page">
      <video className="background-video" autoPlay loop muted>
        <source src={videoSrc} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="content-container">
        {/* Existing search bar — unchanged */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="Property Name, Price or Address"
            value={searchQuery}
            onChange={handleSearchChange}
          />

          <button className="search-button" type="button">
            <i className="fas fa-search"></i>
          </button>
        </div>

        {/* Existing SmartEstate listings — unchanged */}
        <section className="smartestate-section">
          <h1>SmartEstate Properties</h1>

          <div className="property-list">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))
            ) : (
              <p>No SmartEstate properties found.</p>
            )}
          </div>
        </section>

        {/* New external listings section */}
        <section className="explore-section">
          <h1>Explore More Properties</h1>
          <p>Discover property listings from external sources.</p>

          {externalLoading && <p>Loading explore listings...</p>}

          {!externalLoading && externalError && <p>{externalError}</p>}

          {!externalLoading &&
            !externalError &&
            externalProperties.length === 0 && (
              <p>No external listings are currently available.</p>
            )}

          {!externalLoading &&
            !externalError &&
            externalProperties.length > 0 && (
              <div className="explore-property-list">
                {externalProperties.map((property) => (
                  <article className="explore-property-card" key={property.id}>

<div className="explore-image-container">
  <img
    className="explore-property-image"
    src={getExternalImage(property)}
    alt={property.title || 'Property'}
    loading="lazy"
    onError={(e) => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = defaultImage;
    }}
  />
</div>


                    <div className="explore-property-info">
                      <h3>{property.title || "Property listing"}</h3>

                      <p className="explore-property-price">
                        {formatExternalPrice(property)}
                      </p>

                      <p>{property.address || "Location not available"}</p>

                      <p>
                        {property.bedrooms != null
                          ? `${property.bedrooms} bedrooms`
                          : ""}
                        {property.bedrooms != null && property.bathrooms != null
                          ? " · "
                          : ""}
                        {property.bathrooms != null
                          ? `${property.bathrooms} bathrooms`
                          : ""}
                      </p>

                      <p className="explore-source">
                        Source: {property.source || "External listing"}
                      </p>

                      <button
                        className="explore-view-button"
                        type="button"
                        onClick={() =>
                          navigate(
                            `/external-property/${encodeURIComponent(property.id)}`,
                            { state: { property } },
                          )
                        }
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
        </section>
      </div>
    </div>
  );
};

export default PropertiesPage;
