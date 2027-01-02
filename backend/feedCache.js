// Articles fetched from other sites, kept in the database so every visitor gets them at once.
const db = require('./db');

const LOCK_SECONDS = 120;

async function readFeeds(keys) {
  const { rows } = await db.pool.query(
    'SELECT key, data, next_at FROM feed_cache WHERE key = ANY($1::text[]) AND key NOT LIKE \'lock:%\'', [keys]
  );
  return new Map(rows.map((row) => [row.key, { data: row.data ? JSON.parse(row.data) : null, nextAt: row.next_at.getTime() }]));
}

// data = null keeps what is already there and only moves the next attempt.
async function saveFeed(key, data, ttlMs) {
  await db.pool.query(`
    INSERT INTO feed_cache AS f (key, data, next_at) VALUES ($1, $2, NOW() + $3 * INTERVAL '1 millisecond')
    ON CONFLICT (key) DO UPDATE SET data = COALESCE(EXCLUDED.data, f.data), next_at = EXCLUDED.next_at
  `, [key, data && JSON.stringify(data), ttlMs]);
}

// Runs the work only if nobody else is doing it. The lock expires by itself if the function is stopped.
async function withFeedLock(name, work) {
  const { rowCount } = await db.pool.query(`
    INSERT INTO feed_cache AS f (key, locked_until) VALUES ($1, NOW() + $2 * INTERVAL '1 second')
    ON CONFLICT (key) DO UPDATE SET locked_until = EXCLUDED.locked_until
      WHERE f.locked_until IS NULL OR f.locked_until < NOW()
  `, [`lock:${name}`, LOCK_SECONDS]);
  if (!rowCount) return;
  try {
    await work();
  } finally {
    await db.pool.query('UPDATE feed_cache SET locked_until = NULL WHERE key = $1', [`lock:${name}`]);
  }
}

module.exports = { readFeeds, saveFeed, withFeedLock };
