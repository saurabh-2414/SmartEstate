
const crypto = require("crypto");
const { Resend } = require("resend");
const User = require("../models/User");

require("dotenv").config();

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Return the same response whether the account exists or not.
    if (!user) {
      return res.status(200).json({
        message: "If an account exists, a password reset email will be sent.",
      });
    }

    // Generate a secure reset token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token in MongoDB.
    user.resetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires after one hour.
    user.resetTokenExpiration = Date.now() + 60 * 60 * 1000;

    await user.save();

    // Generate production or local frontend reset link.
    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    const resetPasswordLink =
      `${frontendUrl}/reset-password?token=${resetToken}`;

    if (!process.env.RESEND_API_KEY) {
      throw new Error("Resend API key is not configured.");
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "SmartEstate <onboarding@resend.dev>",
      to: user.email,
      subject: "SmartEstate - Password Reset",
      text: `
Hello,

You requested to reset your SmartEstate password.

Click the link below to reset your password:

${resetPasswordLink}

This link will expire in 1 hour.

If you did not request this, please ignore this email.

Regards,
SmartEstate
      `,
    });

    if (error) {
      console.error("Resend password reset email error:", error);
      throw new Error("Unable to send password reset email.");
    }

    console.log("Password reset email sent:", data.id);

    return res.status(200).json({
      message: "If an account exists, a password reset email will be sent.",
    });

  } catch (error) {
    console.error("Error in forgotPassword:", error);

    return res.status(500).json({
      message: "Server error, please try again later",
    });
  }
};
