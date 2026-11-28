const fs = require('fs');
const path = require('path');
const User = require('../models/User');

// Function to get PDFs from the pdfs folder
const getPDFsFromFolder = () => {
  const pdfsDir = path.join(__dirname, '../pdfs');

  try {
    if (!fs.existsSync(pdfsDir)) {
      return [];
    }

    const files = fs.readdirSync(pdfsDir);
    const pdfFiles = files.filter(file => file.endsWith('.pdf'));

    return pdfFiles.map((file, index) => ({
      id: index,
      name: file.replace('-brochure.pdf', '').replace(/_/g, ' '),
      fileName: file,
      url: `/pdfs/${file}`,
      type: 'pdf'
    }));
  } catch (error) {
    console.error('Error reading PDFs folder:', error);
    return [];
  }
};

exports.getDashboard = async (req, res) => {
  try {
    res.status(200).json({
      user: req.user,
      properties: [],
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
