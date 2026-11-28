
const express = require("express");
const crypto = require("crypto");
const User = require("../models/User");

const router = express.Router();

router.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Validate input
    if (
      typeof token !== "string" ||
      !token.trim() ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        message: "A valid token and password of at least 8 characters are required",
      });
    }

    // Hash the incoming token to match the hash stored in MongoDB
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with a valid, unexpired reset token
    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpiration: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    // Assign plain password.
    // The User model's pre-save hook will hash it automatically.
    user.password = newPassword;

    // Invalidate the reset token after use
    user.resetToken = undefined;
    user.resetTokenExpiration = undefined;

    await user.save();

    return res.status(200).json({
      message: "Password successfully updated",
    });

  } catch (error) {
    console.error("Error resetting password:", error);

    return res.status(500).json({
      message: "Server error, please try again later",
    });
  }
});

module.exports = router;
