const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    if (!process.env.UNTERA_API_KEY) {
      return res.status(500).json({
        message: "External property API is not configured.",
      });
    }

    const response = await axios.get(
      "https://api.untera.io/api/v1/listings/search",
      {
        headers: {
          "X-API-Key": process.env.UNTERA_API_KEY,
        },
        params: {
          country: "IN",
          page: 1,
          pageSize: 12,
        },
        timeout: 30000,
      }
    );

    const results = Array.isArray(response.data?.results)
      ? response.data.results
      : [];

    res.json({
      source: "Untera",
      results,
    });
  } catch (error) {
    console.error(
      "External property API error:",
      error.response?.status || error.message
    );

    res.status(502).json({
      message:
        "Unable to load external properties right now. Please try again later.",
    });
  }
});

module.exports = router;
