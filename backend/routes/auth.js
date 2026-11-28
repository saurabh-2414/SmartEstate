const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { forgotPassword } = require("../controllers/authController");
const { getDashboard } = require("../controllers/dashboardController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/forgot-password", forgotPassword);

// Signup route
router.post("/signup", async (req, res) => {
  try {
    const { username, phone, email, password } = req.body;
    const requestedRole = req.body.role || "buyer";

    // Validate required fields
    if (!username || !phone || !email || !password) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    // Restrict public signup roles
    const allowedRoles = ["buyer", "seller"];

    if (!allowedRoles.includes(requestedRole)) {
      return res.status(403).json({
        error: "Invalid registration role",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    const user = new User({
      username: username.trim(),
      phone,
      email: normalizedEmail,
      password,
      role: requestedRole,
    });

    await user.save();

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      token,
      role: user.role,
      message: "User created successfully",
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      error: "Error creating user",
    });
  }
});

// Login

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Return user ID and details along with token
    res.status(200).json({
      token,
      role: user.role,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    res.status(400).json({
      error: "Error logging in",
    });
  }
});

router.get("/dashboard", authMiddleware, getDashboard);

module.exports = router;
