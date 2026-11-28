
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./PropertyExplorer.css";

const API_BASE = "http://localhost:5000";

function getImageUrl(image) {
  if (!image) return "/placeholder.jpg";

  // External APIs provide full image URLs; your backend
  // may return relative paths such as /uploads/home.jpg.
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
}

function PropertyCard({ property, external = false }) {
    const navigate = useNavigate();
  const images = external
    ? property.images
    : property.images;

  const firstImage = Array.isArray(images)
    ? images[0]
    : images;

  const imageUrl = getImageUrl(
    typeof firstImage === "string"
      ? firstImage
      : firstImage?.url
  );

  const title = external
    ? property.title || "Property listing"
    : property.name || "Untitled property";

  const location = external
    ? [property.address, property.country].filter(Boolean).join(", ")
    : [property.city, property.state].filter(Boolean).join(", ");

  const price = external
    ? property.price_usd
    : property.price;

  const currency = external ? "USD" : "INR";

  return (
    <article className="explorer-card">
      <img
        className="explorer-image"
        src={imageUrl}
        alt={title}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = "/placeholder.jpg";
        }}
      />

      <div className="explorer-card-body">
        <span className={`source-label ${external ? "external" : ""}`}>
          {external ? "Explore listing" : "My property"}
        </span>


{external ? (
  <button
    className="explorer-details-btn"
    onClick={() =>
      navigate(
        `/external-property/${encodeURIComponent(property.id)}`,
        { state: { property } }
      )
    }
  >
    View Details
  </button>
) : (
  <button
    className="explorer-details-btn"
    onClick={() =>
      navigate(`/property/${property._id}`)
    }
  >
    View Details
  </button>
)}



        <h3>{title}</h3>
        <p className="explorer-location">
          {location || "Location not available"}
        </p>

        <p className="explorer-price">
          {price != null
            ? new Intl.NumberFormat(
                "en-IN",
                {
                  style: "currency",
                  currency,
                  maximumFractionDigits: 0,
                }
              ).format(Number(price))
            : "Price on request"}
        </p>

        {external && property.url && (
          <a
            className="listing-link"
            href={property.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View original listing ↗
          </a>
        )}
      </div>
    </article>
  );
}

export default function PropertyExplorer() {
  const [myProperties, setMyProperties] = useState([]);
  const [externalProperties, setExternalProperties] = useState([]);
  const [myLoading, setMyLoading] = useState(true);
  const [externalLoading, setExternalLoading] = useState(true);
  const [myError, setMyError] = useState("");
  const [externalError, setExternalError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMyProperties() {
      try {
        const response = await axios.get(
          `${API_BASE}/api/properties`
        );

        if (active) {
          const data = response.data;
          setMyProperties(
            Array.isArray(data) ? data : data.properties || []
          );
        }
      } catch (error) {
        if (active) {
          setMyError("Could not load your properties.");
        }
      } finally {
        if (active) setMyLoading(false);
      }
    }

    async function loadExternalProperties() {
      try {
        const response = await axios.get(
          `${API_BASE}/api/external-properties`
        );

        if (active) {
          setExternalProperties(response.data.results || []);
        }
      } catch (error) {
        if (active) {
          setExternalError(
            "Explore listings are temporarily unavailable."
          );
        }
      } finally {
        if (active) setExternalLoading(false);
      }
    }

    loadMyProperties();
    loadExternalProperties();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="property-explorer">
      <section className="explorer-section">
        <div className="explorer-heading">
          <div>
            <h2>SmartEstate Properties</h2>
            <p>Properties listed in SmartEstate.</p>
          </div>
        </div>

        {myLoading ? (
          <p>Loading your properties...</p>
        ) : myError ? (
          <p className="explorer-message error">{myError}</p>
        ) : myProperties.length === 0 ? (
          <p className="explorer-message">
            No properties added yet.
          </p>
        ) : (
          <div className="explorer-grid">
            {myProperties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
              />
            ))}
          </div>
        )}
      </section>

      <section className="explorer-section">
        <div className="explorer-heading">
          <div>
            <h2>Explore Properties</h2>
            <p>Additional listings from an external provider.</p>
          </div>
        </div>

        {externalLoading ? (
          <p>Loading explore listings...</p>
        ) : externalError ? (
          <p className="explorer-message error">
            {externalError}
          </p>
        ) : externalProperties.length === 0 ? (
          <p className="explorer-message">
            No external listings were returned for India.
            Try again later or check API coverage.
          </p>
        ) : (
          <div className="explorer-grid">
            {externalProperties.map((property, index) => (
              <PropertyCard
                key={property.id || property.url || index}
                property={property}
                external
              />
            ))}
          </div>
        )}

        <p className="untera-attribution">
          Property data provided by{" "}
          <a
            href="https://untera.io"
            target="_blank"
            rel="noopener noreferrer"
          >
            Untera
          </a>
        </p>
      </section>
    </main>
  );
}
