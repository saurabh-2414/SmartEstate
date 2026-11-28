const express = require("express");
const multer = require("multer");
const Property = require("../models/Property");
const authMiddleware = require("../middleware/authMiddleware");
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/cloudinaryUpload");
const router = express.Router();
const mongoose = require("mongoose");

// Multer: keep uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Allow only sellers to manage properties
const requireSeller = (req, res, next) => {
  if (req.user.role !== "seller") {
    return res.status(403).json({
      error: "Only sellers can perform this action",
    });
  }

  next();
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per image
    files: 20,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  },
});

const uploadPropertyImages = (req, res, next) => {
  upload.array("images", 20)(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        error: error.message,
        code: error.code || null,
      });
    }

    next();
  });
};

// Upload multiple images to Cloudinary
const uploadImages = async (files) => {
  const uploadedImages = [];

  try {
    for (const file of files || []) {
      const result = await uploadToCloudinary(file.buffer);
      uploadedImages.push(result);
    }

    return uploadedImages;
  } catch (error) {
    // Clean up any images uploaded before the failure
    await deleteCloudinaryImages(uploadedImages.map((image) => image.publicId));

    throw error;
  }
};

// Delete Cloudinary images using their public IDs

const deleteCloudinaryImages = async (publicIds) => {
  const validIds = (publicIds || []).filter(Boolean);

  console.log("Cloudinary deletion requested:", validIds);

  const results = await Promise.allSettled(
    validIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      }),
    ),
  );

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      console.log("Cloudinary deletion result:", validIds[index], result.value);
    } else {
      console.error(
        "Cloudinary deletion failed:",
        validIds[index],
        result.reason,
      );
    }
  });
};

// Parse amenities from FormData
const getAmenities = (body) => {
  let amenities = body["amenities[]"] || body.amenities || [];

  if (typeof amenities === "string") {
    amenities = amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (!Array.isArray(amenities)) {
    amenities = [];
  }

  return amenities;
};

// Geocoding function
const getCoordinates = async (address, city, state, country) => {
  try {
    const fullAddress = `${address}, ${city}, ${state}, ${country}`;

    console.log("Finding coordinates for:", fullAddress);

    const url =
      `https://nominatim.openstreetmap.org/search?` +
      `format=json&limit=1&q=${encodeURIComponent(fullAddress)}`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "SmartEstate/1.0",
      },
    });

    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }

    return {
      latitude: null,
      longitude: null,
    };
  } catch (error) {
    console.error("Geocoding error:", error.message);

    return {
      latitude: null,
      longitude: null,
    };
  }
};

// Create property
router.post(
  "/properties",
  authMiddleware,
  requireSeller,
  uploadPropertyImages,
  async (req, res) => {
    let uploadedImages = [];

    try {
      uploadedImages = await uploadImages(req.files);

      const imageUrls = uploadedImages.map((image) => image.url);
      const imagePublicIds = uploadedImages.map((image) => image.publicId);

      const amenities = getAmenities(req.body);

      const { latitude, longitude } = await getCoordinates(
        req.body.address,
        req.body.city,
        req.body.state,
        req.body.country,
      );

      const property = new Property({
        // Basic property details
        name: req.body.name,
        description: req.body.description,

        // Property specifications
        bedrooms: req.body.bedrooms,
        bathrooms: req.body.bathrooms,
        floorArea: req.body.floorArea,
        totalFloors: req.body.totalFloors,

        // Property location
        address: req.body.address,
        city: req.body.city,
        state: req.body.state,
        country: req.body.country,

        // Property amenities
        amenities,

        // Contact details
        contactName: req.body.contactName,
        contactEmail: req.body.contactEmail,
        contactPhoneNumber: req.body.contactPhoneNumber,

        // Price and documentation
        price: req.body.price,
        legalDocumentation: req.body.legalDocumentation,

        // Server-managed fields
        images: imageUrls,
        imagePublicIds,
        latitude,
        longitude,
        owner: req.user._id,
      });

      await property.save();

      res.status(201).json(property);
    } catch (error) {
      console.error("Error creating property:", error);

      await deleteCloudinaryImages(
        uploadedImages.map((image) => image.publicId),
      );

      const statusCode =
        error.name === "ValidationError" || error.name === "CastError"
          ? 400
          : 500;

      res.status(statusCode).json({
        error: error.message || "Error creating property",
      });
    }
  },
);

// Get all properties - Public
router.get("/properties", async (req, res) => {
  try {
    const properties = await Property.find();
    res.status(200).json(properties);
  } catch (error) {
    res.status(400).json({
      error: "Error fetching properties",
    });
  }
});

// Get single property - Public
router.get("/properties/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        error: "Invalid property ID",
      });
    }
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        error: "Property not found",
      });
    }

    res.status(200).json(property);
  } catch (error) {
    res.status(400).json({
      error: "Error fetching property",
    });
  }
});

// Update property - Owner only
router.put(
  "/properties/:id",
  authMiddleware,
  requireSeller,
  uploadPropertyImages,
  async (req, res) => {
    let newlyUploadedImages = [];

    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: "Invalid property ID",
        });
      }
      const property = await Property.findById(req.params.id);

      if (!property) {
        return res.status(404).json({
          error: "Property not found",
        });
      }

      if (!property.owner) {
        return res.status(403).json({
          error: "Property owner is not assigned",
        });
      }

      if (property.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          error: "You are not authorized to update this property",
        });
      }

      // Read the images the user wants to keep
      let existingImages = property.images || [];

      if (req.body.existingImages !== undefined) {
        try {
          existingImages = JSON.parse(req.body.existingImages);

          if (!Array.isArray(existingImages)) {
            throw new Error("Existing images must be an array");
          }
        } catch (error) {
          return res.status(400).json({
            error: "Invalid existing images data",
          });
        }
      }

      // Only allow images that already belong to this property
      const currentImages = property.images || [];

      const invalidImages = existingImages.some(
        (image) => !currentImages.includes(image),
      );

      if (invalidImages) {
        return res.status(400).json({
          error: "Invalid existing image supplied",
        });
      }

      // Upload newly selected images
      newlyUploadedImages = await uploadImages(req.files);

      const newImageUrls = newlyUploadedImages.map((image) => image.url);

      const newImagePublicIds = newlyUploadedImages.map(
        (image) => image.publicId,
      );

      // Keep the public IDs corresponding to the retained images
      const oldPublicIds = property.imagePublicIds || [];

      const retainedPublicIds = existingImages.map((imageUrl) => {
        const index = currentImages.indexOf(imageUrl);
        return oldPublicIds[index] || "";
      });

      const finalImages = [...existingImages, ...newImageUrls];

      const finalPublicIds = [...retainedPublicIds, ...newImagePublicIds];

      let latitude = req.body.latitude;
      let longitude = req.body.longitude;

      if (
        latitude === undefined ||
        longitude === undefined ||
        latitude === "" ||
        longitude === ""
      ) {
        const coordinates = await getCoordinates(
          req.body.address,
          req.body.city,
          req.body.state,
          req.body.country,
        );

        latitude = coordinates.latitude;
        longitude = coordinates.longitude;
      }

      const updatedPropertyData = {
        name: req.body.name,
        description: req.body.description,
        images: finalImages,
        imagePublicIds: finalPublicIds,
        bedrooms: req.body.bedrooms,
        bathrooms: req.body.bathrooms,
        floorArea: req.body.floorArea,
        totalFloors: req.body.totalFloors,
        amenities: getAmenities(req.body),
        address: req.body.address,
        city: req.body.city,
        state: req.body.state,
        country: req.body.country,
        latitude,
        longitude,
        contactName: req.body.contactName,
        contactEmail: req.body.contactEmail,
        contactPhoneNumber: req.body.contactPhoneNumber,
        legalDocumentation: req.body.legalDocumentation,
        price: req.body.price,
      };

      Object.assign(property, updatedPropertyData);

      await property.save();

      // Delete images removed by the user, after saving successfully
      const retainedSet = new Set(finalPublicIds.filter(Boolean));

      const removedPublicIds = oldPublicIds.filter(
        (publicId) => publicId && !retainedSet.has(publicId),
      );

      await deleteCloudinaryImages(removedPublicIds);

      res.status(200).json(property);
    } catch (error) {
      console.error("Update property error:", error);

      await deleteCloudinaryImages(
        newlyUploadedImages.map((image) => image.publicId),
      );

      res.status(500).json({
        error: error.message || "Error updating property",
      });
    }
  },
);

// Delete property - Owner only
router.delete(
  "/properties/:id",
  authMiddleware,
  requireSeller,
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: "Invalid property ID",
        });
      }
      const property = await Property.findById(req.params.id);

      if (!property) {
        return res.status(404).json({
          error: "Property not found",
        });
      }

      if (!property.owner) {
        return res.status(403).json({
          error: "Property owner is not assigned",
        });
      }

      if (property.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          error: "You are not authorized to delete this property",
        });
      }

      await Property.findByIdAndDelete(req.params.id);

      await deleteCloudinaryImages(property.imagePublicIds || []);

      res.status(200).json({
        message: "Property deleted successfully",
      });
    } catch (error) {
      console.error("Delete property error:", error);

      res.status(500).json({
        error: "Error deleting property",
      });
    }
  },
);

module.exports = router;
