const express = require('express');
const router = express.Router();

/**
 * GET /api/download
 * Proxies a download for YouTube videos or direct file URLs.
 * 
 * Query Params:
 *   ?url=<original-url>       — The original URL to download
 *   ?type=youtube|file        — The type of download
 */
router.get('/download', async (req, res) => {
  const { url, type } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter.' });
  }

  console.log('Downloading type:', type, 'URL:', url);

  try {
    if (type === 'youtube') {
      // play-dl can still resolve signed YouTube format URLs quickly even when
      // its stream() helper fails for some current YouTube responses.
      let play;
      try {
        play = require('play-dl');
      } catch {
        return res.status(500).json({ error: 'YouTube download module not installed.' });
      }

      if (play.yt_validate(url) !== 'video') {
        return res.status(400).json({ error: 'Invalid YouTube Video URL.' });
      }

      const info = await play.video_info(url);
      const rawTitle = info.video_details.title || 'youtube-video';
      const title = rawTitle.replace(/[^\w\s-]/g, '').trim() || 'youtube-video';
      const format = info.format.find((item) =>
        item.url &&
        item.mimeType &&
        item.mimeType.includes('video/mp4') &&
        item.audioQuality
      ) || info.format.find((item) => item.url && item.audioQuality);

      if (!format || !format.url) {
        return res.status(502).json({ error: 'No downloadable video format was found.' });
      }

      const https = require('https');
      const http = require('http');
      const parsedVideoUrl = new URL(format.url);
      const client = parsedVideoUrl.protocol === 'https:' ? https : http;

      res.header('Content-Disposition', `attachment; filename="${title}.mp4"`);
      res.header('Content-Type', format.mimeType || 'video/mp4');

      client.get(format.url, { headers: { 'User-Agent': 'Sniplink/1.0' } }, (upstream) => {
        if (upstream.statusCode >= 300 && upstream.statusCode < 400 && upstream.headers.location) {
          res.redirect(upstream.headers.location);
          return;
        }

        if (upstream.statusCode === 403) {
          return res.status(502).json({ error: 'YouTube blocked this server-side download request.' });
        }

        if (upstream.statusCode !== 200) {
          return res.status(502).json({ error: 'Failed to fetch the YouTube video stream.' });
        }

        if (upstream.headers['content-length']) {
          res.header('Content-Length', upstream.headers['content-length']);
        }

        upstream.pipe(res);
      }).on('error', (err) => {
        console.error('YouTube download proxy error:', err);
        res.status(502).json({ error: 'Failed to download the YouTube video.' });
      });

    } else if (type === 'file') {
      // Proxy download for direct file URLs
      const https = require('https');
      const http = require('http');
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      // Get the filename from the URL path
      const filename = parsedUrl.pathname.split('/').pop() || 'download';

      client.get(url, { headers: { 'User-Agent': 'Sniplink/1.0' } }, (upstream) => {
        // Follow redirects
        if (upstream.statusCode >= 300 && upstream.statusCode < 400 && upstream.headers.location) {
          res.redirect(upstream.headers.location);
          return;
        }

        if (upstream.statusCode !== 200) {
          return res.status(502).json({ error: 'Failed to fetch the file from the source.' });
        }

        // Forward content headers
        if (upstream.headers['content-type']) res.header('Content-Type', upstream.headers['content-type']);
        if (upstream.headers['content-length']) res.header('Content-Length', upstream.headers['content-length']);
        res.header('Content-Disposition', `attachment; filename="${filename}"`);

        upstream.pipe(res);
      }).on('error', (err) => {
        console.error('Download proxy error:', err);
        res.status(502).json({ error: 'Failed to download the file.' });
      });

    } else {
      return res.status(400).json({ error: 'Invalid download type. Use "youtube" or "file".' });
    }
  } catch (err) {
    console.error('Download error:', err.message);
    res.status(500).json({ error: 'Download failed. Please try again.' });
  }
});

module.exports = router;
