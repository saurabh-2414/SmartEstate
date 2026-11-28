
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

const Property = require("../models/Property");
const Inquiry = require("../models/Inquiry");

require("dotenv").config();

exports.contactOwner = async (req, res) => {
  try {
    const { propertyId, name, phone, email, message } = req.body;

    // 1. Validate required fields
    if (
      !propertyId ||
      !name?.trim() ||
      !phone?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        message: "Name, mobile number, property ID and message are required",
      });
    }

    // 2. Validate property ID
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    // 3. Validate mobile number (Indian 10-digit format)
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(phone.trim())) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit Indian mobile number",
      });
    }

    // 4. Validate optional email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const buyerEmail = email?.trim().toLowerCase() || "";

    if (buyerEmail && !emailRegex.test(buyerEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // 5. Find property and seller
    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (!property.owner) {
      return res.status(400).json({
        message: "This property does not have an assigned seller",
      });
    }

    // 6. Prevent seller from contacting their own property
    if (property.owner.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot contact yourself",
      });
    }

    // 7. Save inquiry in MongoDB
    const inquiry = new Inquiry({
      property: property._id,
      buyer: req.user._id,
      seller: property.owner,
      name: name.trim(),
      phone: phone.trim(),
      email: buyerEmail,
      message: message.trim(),
    });

    await inquiry.save();

    // 8. Send optional email notification
    if (property.contactEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        await transporter.sendMail({
          from: `"SmartEstate" <${process.env.EMAIL_USER}>`,
          to: property.contactEmail,
          replyTo: buyerEmail || undefined,
          subject: `New Property Inquiry - ${property.name}`,
          text: `
Hello ${property.contactName || "Seller"},

You have received a new property inquiry through SmartEstate.

Property: ${property.name}

Buyer Name: ${name.trim()}
Buyer Mobile: ${phone.trim()}
Buyer Email: ${buyerEmail || "Not provided"}

Message:
${message.trim()}

Please log in to your SmartEstate account to view this inquiry.

Regards,
SmartEstate
          `,
        });
      } catch (emailError) {
        // Inquiry is already saved, so email failure won't lose it.
        console.error("Inquiry saved, but email notification failed:", emailError);
      }
    }

    return res.status(201).json({
      message: "Your inquiry has been submitted successfully!",
      inquiryId: inquiry._id,
    });

  } catch (error) {
    console.error("Error in contactOwner:", error);

    return res.status(500).json({
      message: "Failed to submit inquiry. Please try again later.",
    });
  }
};
