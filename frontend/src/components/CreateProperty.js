import API_BASE_URL from "../apiConfig";
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import "./CreateProperty.css";

const CreateProperty = () => {
  const [formFields, setFormFields] = useState({
    name: "",
    description: "",
    images: [],
    bedrooms: "",
    bathrooms: "",
    floorArea: "",
    totalFloors: "",
    amenities: "",
    address: "",
    city: "",
    state: "",
    country: "",
    latitude: null,
    longitude: null,
    contactName: "",
    contactEmail: "",
    contactPhoneNumber: "",
    price: "",
  });

  const [mapPosition, setMapPosition] = useState(null);
  const [findingLocation, setFindingLocation] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    let formErrors = [];
    if (formFields.latitude == null || formFields.longitude == null) {
      formErrors.push("Please find and confirm the property location");
    }

    if (!formFields.name.trim()) formErrors.push("Property name is required");
    if (!formFields.description.trim())
      formErrors.push("Property description is required");

    if (!formFields.contactEmail) {
      formErrors.push("Contact email is required");
    } else if (!/\S+@\S+\.\S+/.test(formFields.contactEmail)) {
      formErrors.push("Email address is invalid");
    }

    if (!formFields.contactPhoneNumber) {
      formErrors.push("Contact phone number is required");
    } else if (!/^\d{10}$/.test(formFields.contactPhoneNumber)) {
      formErrors.push("Phone number must be exactly 10 digits");
    }

    if (!formFields.price || formFields.price <= 0) {
      formErrors.push("Price must be a positive number");
    }

    if (formErrors.length > 0) {
      alert(formErrors.join("\n"));
      return false;
    }

    return true;
  };

  const handleChange = (e) => {
    setFormFields({ ...formFields, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormFields({ ...formFields, images: files });
  };

  const findLocation = async () => {
    const { address, city, state, country } = formFields;

    if (!address || !city || !state || !country) {
      alert("Please enter address, city, state and country first.");
      return;
    }

    try {
      setFindingLocation(true);

      const fullAddress = `${address}, ${city}, ${state}, ${country}`;

      const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            format: "json",
            q: fullAddress,
            limit: 1,
          },
        },
      );

      if (!response.data || response.data.length === 0) {
        alert("Location not found. Please check the address.");
        return;
      }

      const latitude = parseFloat(response.data[0].lat);
      const longitude = parseFloat(response.data[0].lon);

      setMapPosition([latitude, longitude]);

      setFormFields((prev) => ({
        ...prev,
        latitude,
        longitude,
      }));
    } catch (error) {
      console.error("Error finding location:", error);
      alert("Unable to find location.");
    } finally {
      setFindingLocation(false);
    }
  };

  const customMarkerIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const formData = new FormData();

    for (let key in formFields) {
      if (key !== "images" && key !== "amenities") {
        formData.append(key, formFields[key]);
      }
    }

    // ✅ Convert amenities string to array
    const amenitiesArray = formFields.amenities
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "");
    amenitiesArray.forEach((amenity) =>
      formData.append("amenities[]", amenity),
    );

    // ✅ Append images only once
    formFields.images.forEach((image) => formData.append("images", image));

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/properties`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Property created successfully!");
      navigate("/admin");
    } catch (error) {
      console.error(
        "Error creating property:",
        error.response?.data || error.message,
      );

      if (error.response?.status === 401) {
        alert("Your session has expired. Please login again.");

        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.error ||
          "Error creating property. Please try again.",
      );
    }
  };

  return (
    <div className="create-property-page">
      <div className="create-property-container">
        <h1 className="create-property-title">Create Property Listing</h1>
        <p className="create-property-subtitle">
          Add your property details and reach potential buyers and renters
          through SmartEstate.
        </p>
        <form
          className="create-property-form"
          onSubmit={handleSubmit}
          encType="multipart/form-data"
        >
          <input
            type="text"
            name="name"
            placeholder="Property Name"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <textarea
            name="description"
            placeholder="Property Description"
            required
            onChange={handleChange}
            className="create-property-textarea"
          />
          <input
            type="file"
            name="images"
            multiple
            onChange={handleImageChange}
            className="create-property-input"
          />
          <input
            type="number"
            name="bedrooms"
            placeholder="Bedrooms"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="number"
            name="bathrooms"
            placeholder="Bathrooms"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="number"
            name="floorArea"
            placeholder="Floor Area (sq. ft.)"
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="number"
            name="totalFloors"
            placeholder="Total Floors"
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="text"
            name="amenities"
            placeholder="Amenities (comma separated)"
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="text"
            name="address"
            placeholder="Address"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="text"
            name="state"
            placeholder="State"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="text"
            name="country"
            placeholder="Country"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <div className="create-property-location">
            <button
              type="button"
              onClick={findLocation}
              className="find-location-button"
              disabled={findingLocation}
            >
              {findingLocation ? "Finding Location..." : "Find Location"}
            </button>

            {mapPosition && (
              <div className="create-property-map-section">
                <div className="create-property-map">
                  <MapContainer
                    key={`${mapPosition[0]}-${mapPosition[1]}`}
                    center={mapPosition}
                    zoom={16}
                    className="create-property-map-container"
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker
                      position={mapPosition}
                      icon={customMarkerIcon}
                      draggable={true}
                      eventHandlers={{
                        dragend: (event) => {
                          const marker = event.target;
                          const location = marker.getLatLng();

                          const latitude = location.lat;
                          const longitude = location.lng;

                          setMapPosition([latitude, longitude]);

                          setFormFields((prev) => ({
                            ...prev,
                            latitude,
                            longitude,
                          }));
                        },
                      }}
                    >
                      <Popup>
                        Drag this marker to the exact property location.
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>

                <div className="create-map-coordinate-info">
                  <div className="create-coordinate-item">
                    <span>Latitude</span>
                    <strong>{Number(mapPosition[0]).toFixed(6)}</strong>
                  </div>

                  <div className="create-coordinate-item">
                    <span>Longitude</span>
                    <strong>{Number(mapPosition[1]).toFixed(6)}</strong>
                  </div>
                </div>

                <p className="create-map-help-text">
                  Drag the marker to adjust the exact property location.
                </p>
              </div>
            )}
          </div>
          <input
            type="text"
            name="contactName"
            placeholder="Contact Name"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="email"
            name="contactEmail"
            placeholder="Contact Email"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <input
            type="tel"
            name="contactPhoneNumber"
            placeholder="Contact Phone Number"
            required
            onChange={handleChange}
            className="create-property-input"
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            required
            onChange={handleChange}
            className="create-property-input"
          />
          <button type="submit" className="create-property-button">
            Create Property
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProperty;
