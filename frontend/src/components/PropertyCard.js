
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart } from 'react-icons/fa';
import './PropertyCard.css';
import defaultImage from './images/img.jpg';

const PropertyCard = ({ property }) => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');

  // Get the correct image URL or use the default image
  const getImageUrl = (image) => {
    if (!image || typeof image !== 'string') {
      return defaultImage;
    }

    if (
      image.startsWith('http://') ||
      image.startsWith('https://')
    ) {
      return image;
    }

    return `http://localhost:5000/${
      image.startsWith('/') ? image.slice(1) : image
    }`;
  };

  // Open property details
  const handleClick = () => {
    navigate(`/property/${property._id}`);
  };

  // Save property for buyers
  const handleSave = (e) => {
    e.stopPropagation();

    const saved = JSON.parse(
      localStorage.getItem('savedProperties') || '[]'
    );

    const exists = saved.find(
      (p) => p._id === property._id
    );

    if (exists) {
      alert('Already saved!');
      return;
    }

    saved.push(property);

    localStorage.setItem(
      'savedProperties',
      JSON.stringify(saved)
    );

    alert('Property saved to your dashboard!');
  };

  return (
    <div
      className="property-card"
      onClick={handleClick}
    >
      {/* Property image or default image */}
      <div className="image-container">
        <img
          src={getImageUrl(property.images?.[0])}
          alt={property.name || 'Property'}
          className="property-image"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultImage;
          }}
        />

        {property.images?.length > 0 && (
          <div className="image-overlay">
            <span className="image-count">
              {property.images.length} photos
            </span>
          </div>
        )}
      </div>

      {/* Property information */}
      <div className="property-info">
        <h3 className="property-type">
          {property.name}
        </h3>

        <p className="property-price">
          ₹{property.price}
        </p>

        <p className="property-size">
          {property.floorArea} sqft
        </p>

        <p className="property-address">
          {property.address}, {property.city},{' '}
          {property.state}, {property.country}
        </p>

        <p className="property-status">
          {property.status}
        </p>
      </div>

      {/* Save button only for buyers */}
      {role === 'buyer' && (
        <button
          type="button"
          className="property-save-btn"
          onClick={handleSave}
          aria-label="Save property"
        >
          <FaHeart />
        </button>
      )}
    </div>
  );
};

export default PropertyCard;
