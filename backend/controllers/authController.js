const crypto = require("crypto");
const nodemailer = require("nodemailer");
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

    const resetPasswordLink =
      `http://localhost:3000/reset-password?token=${resetToken}`;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"SmartEstate" <${process.env.EMAIL_USER}>`,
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

    res.status(200).json({
      message: "If an account exists, a password reset email will be sent.",
    });

  } catch (error) {
    console.error("Error in forgotPassword:", error);

    res.status(500).json({
      message: "Server error, please try again later",
    });
  }
};
