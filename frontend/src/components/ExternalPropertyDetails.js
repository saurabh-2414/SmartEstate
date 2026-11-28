
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./ExternalPropertyDetails.css";

export default function ExternalPropertyDetails() {
  const { state } = useLocation();
  const property = state?.property;

  if (!property) {
    return (
      <main className="external-details">
        <h2>Property details unavailable</h2>
        <p>Please return to Explore Properties and select a listing.</p>
        <Link to="/explore-properties">
          ← Back to Explore Properties
        </Link>
      </main>
    );
  }

  const images = Array.isArray(property.images)
    ? property.images
    : [];

  const formatINR = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <main className="external-details">
      <Link
        className="back-link"
        to="/explore-properties"
      >
        ← Back to Explore Properties
      </Link>

      <div className="external-details-header">
        <div>
          <span className="external-badge">
            External Listing · {property.source || "Untera"}
          </span>

          <h1>{property.title}</h1>
          <p className="external-address">
            <span aria-hidden="true">📍</span>{" "}
            {property.address || "Location unavailable"}
          </p>
        </div>

        <div className="external-price">
          {property.original_price != null &&
          property.original_currency === "INR"
            ? formatINR(property.original_price)
            : property.price_usd != null
              ? `US$${Number(property.price_usd).toLocaleString("en-US")}`
              : "Price on request"}
        </div>
      </div>

      {images.length > 0 ? (
        <div className="external-gallery">
          {images.slice(0, 5).map((image, index) => (
            <img
              key={`${image}-${index}`}
              src={
                image.startsWith("http")
                  ? image
                  : `https://untera.io${image}`
              }
              alt={`${property.title} - image ${index + 1}`}
              loading={index === 0 ? "eager" : "lazy"}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ))}
        </div>
      ) : (
        <p>No property images are available.</p>
      )}

      <section className="external-overview">
        <h2>Property Overview</h2>

        <div className="external-specs">
          <div>
            <span>Bedrooms</span>
            <strong>{property.bedrooms ?? "N/A"}</strong>
          </div>

          <div>
            <span>Bathrooms</span>
            <strong>{property.bathrooms ?? "N/A"}</strong>
          </div>

          <div>
            <span>Property Type</span>
            <strong>
              {property.property_subtype || property.type || "N/A"}
            </strong>
          </div>

          <div>
            <span>Area</span>
            <strong>
              {property.sqm != null
                ? `${property.sqm} m²`
                : "N/A"}
            </strong>
          </div>

          <div>
            <span>Transaction</span>
            <strong>{property.transaction || "N/A"}</strong>
          </div>

          <div>
            <span>Country</span>
            <strong>{property.country || "N/A"}</strong>
          </div>
        </div>
      </section>

      {property.latitude != null &&
        property.longitude != null && (
          <section className="external-map">
            <h2>Property Location</h2>

            <iframe
              title="Property location map"
              width="100%"
              height="350"
              loading="lazy"
              style={{ border: 0, borderRadius: 12 }}
              src={`https://www.openstreetmap.org/export/embed.html?marker=${property.latitude},${property.longitude}&layer=mapnik`}
            />

            <a
              href={`https://www.openstreetmap.org/?mlat=${property.latitude}&mlon=${property.longitude}#map=16/${property.latitude}/${property.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open map in a new tab
            </a>
          </section>
        )}

      <section className="external-contact">
        <h2>Interested in this property?</h2>
        <p>
          View the original listing to check availability and contact
          the listing provider.
        </p>

        <a
          className="original-listing-btn"
          href={property.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          View Original Listing ↗
        </a>

        <p className="provider-attribution">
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
