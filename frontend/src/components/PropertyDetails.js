import API_BASE_URL from "../apiConfig";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import ImageGallery from "react-image-gallery";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

import L from "leaflet";

import ContactOwnerForm from "./ContactOwnerForm";

import "./PropertyDetails.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);

  // Default location used only until actual property location is found
  const [position, setPosition] = useState([20.5937, 78.9629]);

  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState(false);

  const [showContactForm, setShowContactForm] = useState(false);

  // ------------------------------------------------
  // BOOK PROPERTY
  // ------------------------------------------------

  const handleBookingClick = () => {
    navigate("/booking", {
      state: { id },
    });
  };

  // ------------------------------------------------
  // FETCH PROPERTY + FIND MAP LOCATION
  // ------------------------------------------------

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/properties/${id}`,
        );

        const propertyData = response.data;

        setProperty(propertyData);

        /*
         * CASE 1:
         * Property already has latitude and longitude
         */

        if (
          propertyData.latitude !== undefined &&
          propertyData.longitude !== undefined &&
          propertyData.latitude !== null &&
          propertyData.longitude !== null
        ) {
          const lat = Number(propertyData.latitude);
          const lng = Number(propertyData.longitude);

          if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            setPosition([lat, lng]);
            setMapError(false);
            setMapLoading(false);

            return;
          }
        }

        /*
         * CASE 2:
         * Coordinates are not stored.
         * Search property address using Nominatim.
         */

        const fullAddress = [
          propertyData.address,
          propertyData.city,
          propertyData.state,
          propertyData.country,
        ]
          .filter(Boolean)
          .join(", ");

        console.log("Searching map location:", fullAddress);

        try {
          const geocodeResponse = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
              params: {
                format: "json",
                q: fullAddress,
                limit: 1,
              },
            },
          );

          if (geocodeResponse.data && geocodeResponse.data.length > 0) {
            const lat = parseFloat(geocodeResponse.data[0].lat);
            const lng = parseFloat(geocodeResponse.data[0].lon);

            console.log("Location found:", lat, lng);

            setPosition([lat, lng]);
            setMapError(false);
          } else {
            console.warn("Location not found:", fullAddress);

            setMapError(true);
          }
        } catch (geocodeError) {
          console.error("Error finding property location:", geocodeError);

          setMapError(true);
        }

        setMapLoading(false);
      } catch (error) {
        console.error("Error fetching property details:", error);

        setMapLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // ------------------------------------------------
  // LEAFLET MARKER ICON
  // ------------------------------------------------

  const customMarkerIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,

    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  // ------------------------------------------------
  // IMAGE GALLERY
  // ------------------------------------------------

  const renderGallery = () => {
    if (property?.images?.length > 0) {
      const images = property.images.map((image) => {
        const imageUrl = image.startsWith("http")
          ? image
          : `${API_BASE_URL}${image}`;

        return {
          original: imageUrl,
          thumbnail: imageUrl,
        };
      });

      return <ImageGallery items={images} showThumbnails={true} />;
    }

    return <p>No images available</p>;
  };

  // ------------------------------------------------
  // DOWNLOAD BROCHURE
  // ------------------------------------------------

  const downloadBrochure = async () => {
    try {
      const response = await axios({
        url: `${API_BASE_URL}/api/properties/${id}/brochure`,
        method: "GET",
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute("download", `${property.name}-brochure.pdf`);

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading brochure:", error);
    }
  };

  // ------------------------------------------------
  // LOADING PROPERTY
  // ------------------------------------------------

  if (!property) {
    return (
      <div className="property-details-container">
        <p>Loading property...</p>
      </div>
    );
  }

  // ------------------------------------------------
  // PROPERTY DETAILS
  // ------------------------------------------------

  return (
    <div className="property-details-container">
      <div className="property-details-content">
        {/* PROPERTY HEADER */}

        <div className="property-header">
          <h1>{property.name}</h1>

          <p className="property-price">₹{property.price}</p>

          <p className="property-location">
            {property.address}, {property.city}, {property.state},{" "}
            {property.country}
          </p>
        </div>

        {/* MAIN PROPERTY SECTION */}

        <div className="property-details-main">
          {/* IMAGES */}

          <div className="property-images">{renderGallery()}</div>

          {/* PROPERTY INFORMATION */}

          <div className="property-info">
            <div className="property-summary">
              <p>
                <b>Description:</b> {property.description}
              </p>

              <div className="property-specs">
                <p>
                  <b>Bedrooms:</b> {property.bedrooms}
                </p>

                <p>
                  <b>Bathrooms:</b> {property.bathrooms}
                </p>

                <p>
                  <b>Floor Area:</b> {property.floorArea} sq. ft.
                </p>

                <p>
                  <b>Total Floors:</b> {property.totalFloors}
                </p>

                <p>
                  <b>Amenities:</b> {property.amenities?.join(", ")}
                </p>
              </div>
            </div>

            {/* CONTACT OWNER */}

            <div className="property-contact">
              <h3>Contact Owner</h3>

              <p>
                <b>Name:</b> {property.contactName}
              </p>

              <p>
                <b>Email:</b> {property.contactEmail}
              </p>

              <p>
                <b>Phone:</b> {property.contactPhoneNumber}
              </p>

              <button
                className="contact-button"
                onClick={() => setShowContactForm(true)}
              >
                Contact Owner
              </button>

              <button className="download-button" onClick={downloadBrochure}>
                Download Brochure
              </button>

              <button className="booking-button" onClick={handleBookingClick}>
                Book Now
              </button>
            </div>
          </div>
        </div>

        {/* PROPERTY MAP */}

        <div className="property-map">
          <h2>Property Location</h2>

          <p>
            {property.address}, {property.city}, {property.state}
          </p>

          {mapLoading ? (
            <p>Finding property location...</p>
          ) : mapError ? (
            <p>Exact property location could not be found.</p>
          ) : (
            <MapContainer
              key={`${position[0]}-${position[1]}`}
              center={position}
              zoom={15}
              scrollWheelZoom={true}
              style={{
                height: "400px",
                width: "100%",
                borderRadius: "10px",
              }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker position={position} icon={customMarkerIcon}>
                <Popup>
                  <div>
                    <strong>{property.name}</strong>
                    <br />
                    <br />
                    📍 {property.address}, {property.city}, {property.state}
                    <br />
                    <strong>
                      ₹{Number(property.price).toLocaleString("en-IN")}
                    </strong>
                    <br />
                    <br />
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${position[0]}&mlon=${position[1]}#map=17/${position[0]}/${position[1]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Location ↗
                    </a>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          )}
        </div>

        {/* CONTACT OWNER MODAL */}

        {showContactForm && (
          <ContactOwnerForm
            property={property}
            onClose={() => setShowContactForm(false)}
          />
        )}
      </div>
    </div>
  );
};

export default PropertyDetails;
