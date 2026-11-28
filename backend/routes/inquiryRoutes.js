
const express = require("express");
const mongoose = require("mongoose");
const Inquiry = require("../models/Inquiry");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET: Fetch inquiries received by the logged-in seller
router.get("/seller/inquiries", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({
        message: "Only sellers can view inquiries",
      });
    }

    const inquiries = await Inquiry.find({
      seller: req.user._id,
    })
      .populate("property", "name city state price images")
      .sort({ createdAt: -1 });

    return res.status(200).json(inquiries);
  } catch (error) {
    console.error("Error fetching seller inquiries:", error);

    return res.status(500).json({
      message: "Failed to fetch inquiries",
    });
  }
});

// PATCH: Update inquiry status
router.patch("/seller/inquiries/:id/status", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({
        message: "Only sellers can update inquiry status",
      });
    }

    const { status } = req.body;
    const allowedStatuses = ["New", "Contacted", "Closed"];

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid inquiry ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid inquiry status",
      });
    }

    // Only update an inquiry belonging to this seller
    const inquiry = await Inquiry.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
      },
      { status },
      { new: true, runValidators: true }
    ).populate("property", "name city state price");

    if (!inquiry) {
      return res.status(404).json({
        message: "Inquiry not found",
      });
    }

    return res.status(200).json({
      message: "Inquiry status updated successfully",
      inquiry,
    });
  } catch (error) {
    console.error("Error updating inquiry status:", error);

    return res.status(500).json({
      message: "Failed to update inquiry status",
    });
  }
});


// GET: Fetch inquiries submitted by the logged-in buyer
router.get("/buyer/inquiries", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "buyer") {
      return res.status(403).json({
        message: "Only buyers can view their inquiries",
      });
    }

    const inquiries = await Inquiry.find({
      buyer: req.user._id,
    })
      .populate("property", "name city state price images")
      .sort({ createdAt: -1 });

    return res.status(200).json(inquiries);
  } catch (error) {
    console.error("Error fetching buyer inquiries:", error);

    return res.status(500).json({
      message: "Failed to fetch your inquiries",
    });
  }
});


module.exports = router;
