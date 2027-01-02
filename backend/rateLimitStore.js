// Attempt counters for express-rate-limit, kept in Postgres because every Vercel
// instance has its own memory. Emails and addresses are stored only as hashes.
const crypto = require('crypto');
const db = require('./db');

class PostgresStore {
  constructor(prefix) {
    this.prefix = prefix;
    this.localKeys = false;
  }

  init(options) { this.windowMs = options.windowMs; }

  id(key) { return `${this.prefix}:${crypto.createHash('sha256').update(String(key)).digest('hex')}`; }

  async increment(key) {
    const { rows: [row] } = await db.pool.query(`
      INSERT INTO rate_limits AS r (key, hits, reset_at)
      VALUES ($1, 1, NOW() + $2 * INTERVAL '1 millisecond')
      ON CONFLICT (key) DO UPDATE SET
        hits     = CASE WHEN r.reset_at <= NOW() THEN 1 ELSE r.hits + 1 END,
        reset_at = CASE WHEN r.reset_at <= NOW() THEN EXCLUDED.reset_at ELSE r.reset_at END
      RETURNING hits, reset_at
    `, [this.id(key), this.windowMs]);
    if (Math.random() < 0.02) await db.pool.query('DELETE FROM rate_limits WHERE reset_at <= NOW()');
    return { totalHits: row.hits, resetTime: row.reset_at };
  }

  async decrement(key) {
    await db.pool.query('UPDATE rate_limits SET hits = GREATEST(hits - 1, 0) WHERE key = $1', [this.id(key)]);
  }

  async resetKey(key) {
    await db.pool.query('DELETE FROM rate_limits WHERE key = $1', [this.id(key)]);
  }
}

module.exports = PostgresStore;
