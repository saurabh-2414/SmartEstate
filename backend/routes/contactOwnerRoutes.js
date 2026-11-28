
const express = require('express');
const { contactOwner } = require('../controllers/contactController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Login required to contact property owner
router.post('/contact-owner', authMiddleware, contactOwner);

module.exports = router;
