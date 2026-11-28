
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const Property = require("../models/Property");
const generatePDF = require("../utils/generatePDF");

const router = express.Router();

router.get("/properties/:id/brochure", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid property ID",
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        error: "Property not found",
      });
    }

    // Wait until PDF generation and file writing finish
    const filePath = await generatePDF(property);

    const downloadName = `${property.name}-brochure.pdf`;

    res.download(filePath, downloadName, (error) => {
      if (error) {
        console.error("Error sending PDF:", error);

        if (!res.headersSent) {
          res.status(500).json({
            error: "Unable to download brochure",
          });
        }
      }
    });

  } catch (error) {
    console.error("Error generating brochure:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: "Unable to generate brochure",
      });
    }
  }
});

module.exports = router;
