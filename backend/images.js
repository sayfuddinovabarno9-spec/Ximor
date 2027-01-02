// Pictures live in their own table; posts, messages and profiles keep only a short address.
// Ids are random and can't be guessed, which is what keeps chat pictures private.
const crypto = require('crypto');

const DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,([a-z0-9+/=\s]+)$/i;
const STORED = /^\/api\/images\/([a-f0-9]{32})$/;
const MAX_IMAGE = 2_000_000;
const MAX_TOTAL = 4_200_000; // Vercel refuses requests above 4.5 MB

const isDataUrl = (src) => typeof src === 'string' && DATA_URL.test(src);
const storedId = (src) => STORED.exec(String(src || ''))?.[1] || null;
const plain = (value, fallback = '') => String(value || fallback).replace(/[<>]/g, '').trim().slice(0, 180);

// Keeps new pictures, and already stored ones listed in `keep` (the post being edited).
function cleanImages(input, defaultName = 'Rasm', keep = []) {
  if (!Array.isArray(input)) return [];
  const allowed = new Set(keep.map((image) => image?.src).filter(storedId));
  let total = 0;
  return input.slice(0, 4).map((image) => {
    const src = typeof image?.src === 'string' ? image.src : '';
    if (!allowed.has(src)) {
      if (src.length > MAX_IMAGE || total + src.length > MAX_TOTAL || !isDataUrl(src)) return null;
      total += src.length;
    }
    return {
      id: plain(image.id),
      name: plain(image.name, defaultName),
      size: Math.max(0, Number(image.size) || 0),
      src,
    };
  }).filter(Boolean);
}

// Returns the address of the stored picture; anything that is not a new picture is returned as it is.
async function storeImage(runner, src) {
  const match = DATA_URL.exec(String(src || ''));
  if (!match) return src;
  const id = crypto.randomBytes(16).toString('hex');
  const type = match[1].toLowerCase() === 'jpg' ? 'jpeg' : match[1].toLowerCase();
  await runner.query(
    'INSERT INTO image_files (id, mime, data) VALUES ($1, $2, $3)',
    [id, `image/${type}`, Buffer.from(match[2], 'base64')]
  );
  return `/api/images/${id}`;
}

async function storeImages(runner, images = []) {
  const stored = [];
  for (const image of images) stored.push({ ...image, src: await storeImage(runner, image.src) });
  return stored;
}

async function deleteImages(runner, sources) {
  const ids = sources.map(storedId).filter(Boolean);
  if (ids.length) await runner.query('DELETE FROM image_files WHERE id = ANY($1::text[])', [ids]);
}

module.exports = { cleanImages, storeImage, storeImages, deleteImages, isDataUrl, storedId };
