import API_BASE_URL from "../apiConfig";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./EditProperty.css";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    bedrooms: 0,
    bathrooms: 0,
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
    legalDocumentation: "",
    price: "",
  });

  const [property, setProperty] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [mapPosition, setMapPosition] = useState(null);
  const [findingLocation, setFindingLocation] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Fetch property
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${API_BASE_URL}/api/properties/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = response.data;

        // Check property ownership
        const currentUserId = localStorage.getItem("userId");
        const propertyOwnerId =
          data.owner?._id || data.owner;

        if (
          !currentUserId ||
          currentUserId !== propertyOwnerId
        ) {
          alert("You are not authorized to edit this property.");
          navigate("/properties");
          return;
        }

        setProperty(data);

        setFormData({
          name: data.name || "",
          description: data.description || "",
          bedrooms: data.bedrooms ?? 0,
          bathrooms: data.bathrooms ?? 0,
          floorArea: data.floorArea ?? "",
          totalFloors: data.totalFloors ?? "",
          amenities: Array.isArray(data.amenities)
            ? data.amenities.join(", ")
            : data.amenities || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "",
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          contactName: data.contactName || "",
          contactEmail: data.contactEmail || "",
          contactPhoneNumber: data.contactPhoneNumber || "",
          legalDocumentation: data.legalDocumentation || "",
          price: data.price ?? "",
        });

        // Keep existing image URLs separately
        setExistingImages(data.images || []);

        if (
          data.latitude != null &&
          data.longitude != null
        ) {
          setMapPosition([
            Number(data.latitude),
            Number(data.longitude),
          ]);
        }
      } catch (error) {
        console.error("Error fetching property:", error);
        alert(
          error.response?.data?.error ||
            "Unable to fetch property."
        );
      }
    };

    fetchProperty();
  }, [id, navigate]);

  // Handle normal form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Select new image files
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    setNewImages((prev) => [...prev, ...files]);

    // Allow selecting the same file again if needed
    e.target.value = "";
  };

  // Remove an existing image from the list to keep
  const removeExistingImage = (indexToRemove) => {
    setExistingImages((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  // Remove a newly selected image
  const removeNewImage = (indexToRemove) => {
    setNewImages((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  // Validate form
  const validate = () => {
    const formErrors = [];

    if (!formData.name.trim()) {
      formErrors.push("Property name is required");
    }

    if (!formData.description.trim()) {
      formErrors.push("Property description is required");
    }

    if (!formData.contactEmail) {
      formErrors.push("Contact email is required");
    } else if (!/\S+@\S+\.\S+/.test(formData.contactEmail)) {
      formErrors.push("Email address is invalid");
    }

    if (!formData.contactPhoneNumber) {
      formErrors.push("Contact phone number is required");
    } else if (!/^\d{10}$/.test(formData.contactPhoneNumber)) {
      formErrors.push("Phone number must be exactly 10 digits");
    }

    if (!formData.price || Number(formData.price) <= 0) {
      formErrors.push("Price must be a positive number");
    }

    if (formErrors.length > 0) {
      alert(formErrors.join("\n"));
      return false;
    }

    return true;
  };

  // Find property location
  const findLocation = async () => {
    const { address, city, state, country } = formData;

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
        }
      );

      if (response.data.length === 0) {
        alert("Location not found. Please check the address.");
        return;
      }

      const latitude = parseFloat(response.data[0].lat);
      const longitude = parseFloat(response.data[0].lon);

      setMapPosition([latitude, longitude]);

      setFormData((prev) => ({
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

  // Submit updated property
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setUpdating(true);

      const token = localStorage.getItem("token");

      const data = new FormData();

      // Append property fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          data.append(key, value);
        }
      });

      // Tell backend which existing images should remain
      data.append(
        "existingImages",
        JSON.stringify(existingImages)
      );

      // Append newly selected image files
      newImages.forEach((file) => {
        data.append("images", file);
      });

      await axios.put(
        `${API_BASE_URL}/api/properties/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Property updated successfully!");
      navigate("/admin");
    } catch (error) {
      console.error("Error updating property:", error);

      alert(
        error.response?.data?.error ||
          "Error updating property. Please try again."
      );
    } finally {
      setUpdating(false);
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

  if (!property) {
    return <div className="edit-property-page">Loading property...</div>;
  }

  return (
    <div className="edit-property-page">
      <div className="edit-property-container">
        <h1>Edit Property</h1>

        <p className="edit-property-subtitle">
          Update your property information and keep your listing accurate.
        </p>

        <form
          onSubmit={handleSubmit}
          className="edit-property-form"
        >
          {[
            {
              label: "Property Name",
              name: "name",
              type: "text",
              placeholder: "Enter the property name",
            },
            {
              label: "Property Description",
              name: "description",
              type: "textarea",
              placeholder: "Enter the property description",
            },
            {
              label: "Number of Bedrooms",
              name: "bedrooms",
              type: "number",
              placeholder: "Enter the number of bedrooms",
            },
            {
              label: "Number of Bathrooms",
              name: "bathrooms",
              type: "number",
              placeholder: "Enter the number of bathrooms",
            },
            {
              label: "Floor Area (sq. ft.)",
              name: "floorArea",
              type: "text",
              placeholder: "Enter the floor area in square feet",
            },
            {
              label: "Total Floors",
              name: "totalFloors",
              type: "number",
              placeholder: "Enter the total number of floors",
            },
            {
              label: "Amenities (comma separated)",
              name: "amenities",
              type: "text",
              placeholder: "Enter amenities separated by commas",
            },
            {
              label: "Address",
              name: "address",
              type: "text",
              placeholder: "Enter the property address",
            },
            {
              label: "City",
              name: "city",
              type: "text",
              placeholder: "Enter the city",
            },
            {
              label: "State",
              name: "state",
              type: "text",
              placeholder: "Enter the state",
            },
            {
              label: "Country",
              name: "country",
              type: "text",
              placeholder: "Enter the country",
            },
            {
              label: "Contact Name",
              name: "contactName",
              type: "text",
              placeholder: "Enter the contact name",
            },
            {
              label: "Contact Email",
              name: "contactEmail",
              type: "email",
              placeholder: "Enter the contact email",
            },
            {
              label: "Contact Phone Number",
              name: "contactPhoneNumber",
              type: "text",
              placeholder: "Enter the contact phone number",
            },
            {
              label: "Price",
              name: "price",
              type: "number",
              placeholder: "Enter the price",
            },
          ].map(({ label, name, type, placeholder }) => (
            <div
              key={name}
              className={`form-group ${
                type === "textarea" ? "full-width" : ""
              }`}
            >
              <label htmlFor={name}>{label}</label>

              {type === "textarea" ? (
                <textarea
                  name={name}
                  id={name}
                  placeholder={placeholder}
                  value={formData[name]}
                  onChange={handleChange}
                  className="edit-property-textarea"
                />
              ) : (
                <input
                  type={type}
                  name={name}
                  id={name}
                  placeholder={placeholder}
                  required={type !== "text"}
                  value={formData[name]}
                  onChange={handleChange}
                  className="edit-property-input"
                />
              )}
            </div>
          ))}

          {/* Property Location */}
          <div className="form-group full-width">
            <label>Property Location</label>

            <button
              type="button"
              onClick={findLocation}
              className="find-location-button"
              disabled={findingLocation}
            >
              {findingLocation
                ? "Finding Location..."
                : "Find Location"}
            </button>

            {mapPosition && (
              <div className="edit-property-map-section">
                <div className="edit-property-map">
                  <MapContainer
                    key={`${mapPosition[0]}-${mapPosition[1]}`}
                    center={mapPosition}
                    zoom={16}
                    className="edit-property-map-container"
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
                          const location = event.target.getLatLng();

                          setMapPosition([
                            location.lat,
                            location.lng,
                          ]);

                          setFormData((prev) => ({
                            ...prev,
                            latitude: location.lat,
                            longitude: location.lng,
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

                <div className="map-coordinate-info">
                  <div className="coordinate-item">
                    <span>Latitude</span>
                    <strong>
                      {Number(mapPosition[0]).toFixed(6)}
                    </strong>
                  </div>

                  <div className="coordinate-item">
                    <span>Longitude</span>
                    <strong>
                      {Number(mapPosition[1]).toFixed(6)}
                    </strong>
                  </div>
                </div>

                <p className="map-help-text">
                  Drag the marker to adjust the exact property location.
                </p>
              </div>
            )}
          </div>

          {/* Existing Images */}
          <div className="form-group full-width">
            <label>Existing Property Images</label>

            {existingImages.length > 0 ? (
              <div className="edit-existing-images">
                {existingImages.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="edit-image-item"
                  >
                    <img
                      src={
                        image.startsWith("http")
                          ? image
                          : `${API_BASE_URL}${image}`
                      }
                      alt={`Property ${index + 1}`}
                      className="edit-property-preview"
                    />

                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="remove-property-image"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No existing images. Select new images below.</p>
            )}
          </div>

          {/* New Images */}
          <div className="form-group full-width">
            <label htmlFor="images">Add New Property Images</label>

            <input
              type="file"
              name="images"
              id="images"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="edit-property-file"
            />

            {newImages.length > 0 && (
              <div className="selected-new-images">
                <p>New images selected:</p>

                {newImages.map((file, index) => (
                  <div key={`${file.name}-${index}`}>
                    <span>{file.name}</span>

                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="remove-property-image"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="edit-property-button"
            disabled={updating}
          >
            {updating ? "Updating Property..." : "Update Property"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProperty;
