const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/images/:id — the address never points to another picture, so browsers keep it.
router.get('/:id', async (req, res) => {
  if (!/^[a-f0-9]{32}$/.test(req.params.id)) return res.status(404).end();
  const { rows: [image] } = await db.pool.query('SELECT mime, data FROM image_files WHERE id = $1', [req.params.id]);
  if (!image) return res.status(404).end();
  res.set({
    'Content-Type': image.mime,
    'Cache-Control': 'private, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.send(image.data);
});

module.exports = router;
