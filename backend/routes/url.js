const express = require('express');
const { nanoid } = require('nanoid');
const Url = require('../models/Url');

const router = express.Router();

/**
 * POST /api/shorten
 * Creates a shortened URL from a long URL.
 * 
 * Request Body: { url: "https://example.com/very/long/path" }
 * Response:     { shortUrl: "http://localhost:5000/abc123", shortCode: "abc123", originalUrl: "..." }
 */
router.post('/shorten', async (req, res) => {
  const { url, mode } = req.body;

  // Validate that a URL was provided
  if (!url || !url.trim()) {
    return res.status(400).json({ error: 'Please provide a URL.' });
  }

  // Validate URL format using URL constructor
  try {
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({ error: 'URL must start with http:// or https://' });
    }
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL format. Please enter a valid URL (e.g., https://example.com).' });
  }

  // Determine short code length based on mode
  const codeLength = mode === 'extreme' ? 4 : 8;

  try {
    // Check if this URL has already been shortened with the same length
    const existing = await Url.findOne({ originalUrl: url, $expr: { $eq: [{ $strLenCP: '$shortCode' }, codeLength] } });
    if (existing) {
      return res.json({
        shortUrl: `${process.env.BASE_URL}/${existing.shortCode}`,
        shortCode: existing.shortCode,
        originalUrl: existing.originalUrl,
      });
    }

    // Generate a unique short code
    const shortCode = nanoid(codeLength);

    // Save the new URL mapping to MongoDB
    const newUrl = await Url.create({
      originalUrl: url,
      shortCode,
    });

    return res.status(201).json({
      shortUrl: `${process.env.BASE_URL}/${newUrl.shortCode}`,
      shortCode: newUrl.shortCode,
      originalUrl: newUrl.originalUrl,
    });
  } catch (err) {
    console.error('Error creating short URL:', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});

module.exports = router;
