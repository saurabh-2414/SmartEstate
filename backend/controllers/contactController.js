const { Resend } = require("resend");
const mongoose = require("mongoose");
const Property = require("../models/Property");
const Inquiry = require("../models/Inquiry");
const Contact = require("../models/Contact");

require("dotenv").config();

exports.contactOwner = async (req, res) => {
  try {
    const { propertyId, name, phone, email, message } = req.body;

    // 1. Validate required fields
    if (!propertyId || !name?.trim() || !phone?.trim() || !message?.trim()) {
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

    // 3. Validate mobile number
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

    // 8. Send email notification using Resend
    if (property.contactEmail && process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
          from: process.env.EMAIL_FROM || "SmartEstate <onboarding@resend.dev>",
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

        if (error) {
          console.error("Resend inquiry email error:", error);
        } else {
          console.log("Inquiry notification email sent:", data.id);
        }
      } catch (emailError) {
        console.error(
          "Inquiry saved, but email notification failed:",
          emailError,
        );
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

exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !email?.trim() ||
      !subject?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // Save message in MongoDB
    const contact = await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    // Send optional email notification
    if (process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
          from: process.env.EMAIL_FROM || "SmartEstate <onboarding@resend.dev>",
          to: process.env.CONTACT_EMAIL,
          replyTo: email.trim().toLowerCase(),
          subject: `New Contact Message: ${subject.trim()}`,
          text: `
Name: ${name.trim()}
Email: ${email.trim()}
Subject: ${subject.trim()}

Message:
${message.trim()}
          `,
        });

        if (error) {
          console.error("Contact email error:", error);
        } else {
          console.log("Contact email sent:", data.id);
        }
      } catch (emailError) {
        console.error("Contact email notification failed:", emailError);
      }
    }

    return res.status(201).json({
      message: "Your message has been submitted successfully!",
      contactId: contact._id,
    });
  } catch (error) {
    console.error("Error submitting contact message:", error);

    return res.status(500).json({
      message: "Failed to submit your message. Please try again.",
    });
  }
};
