
const express = require("express");
const router = express.Router();

const {
  submitContact,
} = require("../controllers/contactController");

// General Contact Us form
router.post("/contact", submitContact);

module.exports = router;
