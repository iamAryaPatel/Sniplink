const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const urlRoutes = require('./routes/url');
const downloadRoutes = require('./routes/download');
const Url = require('./models/Url');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend as static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── API Routes ─────────────────────────────────────────────────────────────
app.use('/api', urlRoutes);
app.use('/api', downloadRoutes);

// ─── Redirect Route ─────────────────────────────────────────────────────────
// GET /:code - Looks up the short code in MongoDB and redirects to the original URL
app.get('/:code', async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.code });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found.' });
    }

    // 301 redirect for SEO-friendly permanent redirection
    return res.redirect(301, url.originalUrl);
  } catch (err) {
    console.error('Redirect error:', err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

// ─── MongoDB Connection & Server Start ──────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
