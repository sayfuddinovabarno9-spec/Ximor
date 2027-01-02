const { waitUntil } = require('@vercel/functions');

// Work that continues after the response. On Vercel the function would otherwise be
// paused as soon as the answer is sent; elsewhere this changes nothing.
function inBackground(promise, label) {
  const safe = Promise.resolve(promise).catch((err) => console.error(`${label}:`, err.message));
  waitUntil(safe);
  return safe;
}

module.exports = { inBackground };
