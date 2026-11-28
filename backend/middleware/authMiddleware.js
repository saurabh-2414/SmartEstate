const jwt = require("jsonwebtoken");
const User = require("../models/User");
const mongoose = require('mongoose');

const authMiddleware = async (req, res, next) => {
  try {
    // Read Authorization header
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "No token provided",
      });
    }

    // Extract JWT token
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        error: "Invalid token format",
      });
    }

    // Ensure JWT_SECRET exists
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");

      return res.status(500).json({
        error: "Server authentication configuration error",
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find authenticated user
    // Validate decoded user ID
    if (!decoded.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
      return res.status(401).json({
        error: "Invalid token payload",
      });
    }

    // Find authenticated user
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Session expired. Please login again.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      console.error("JWT verification failed:", error.message);

      return res.status(401).json({
        error: "Invalid token. Please login again.",
      });
    }

    console.error("Auth middleware error:", error.message);

    return res.status(500).json({
      error: "Authentication service error",
    });
  }
};

module.exports = authMiddleware;
