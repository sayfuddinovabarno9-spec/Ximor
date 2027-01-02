// What changed in the forum and chats, in order. Open pages ask for everything after the
// last number they saw. userIds limits an event to those people; without it everyone gets it.
const db = require('./db');

const LIMIT = 200;

async function broadcast(type, data, userIds = null) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    // One writer at a time, so a smaller number never appears after a page has read past it.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('live_events'))");
    const { rows } = await client.query(
      'INSERT INTO live_events (type, data, user_ids) VALUES ($1, $2, $3) RETURNING id',
      [type, JSON.stringify(data), userIds]
    );
    if (Number(rows[0].id) % 50 === 0) {
      await client.query("DELETE FROM live_events WHERE created_at < NOW() - INTERVAL '1 day' AND id < $1", [rows[0].id]);
    }
    await client.query('COMMIT');
  } catch (err) {
    // The post itself is already saved; a missed live update must not turn it into an error.
    await client.query('ROLLBACK').catch(() => {});
    console.error(`live event ${type}:`, err.message);
  } finally {
    client.release();
  }
}

async function changesAfter(after, userId) {
  const { rows: [range] } = await db.pool.query(
    'SELECT COALESCE(MAX(id), 0)::INTEGER AS last, COALESCE(MIN(id), 0)::INTEGER AS first FROM live_events'
  );
  if (after === null) return { last: range.last, events: [] };
  // Older changes are gone (or this is another database): the page should load again.
  if (after > range.last || after < range.first - 1) return { last: range.last, events: [], reset: true };
  if (after === range.last) return { last: range.last, events: [] };
  const { rows } = await db.pool.query(
    `SELECT id::INTEGER AS id, type, data FROM live_events
      WHERE id > $1 AND id <= $2 AND (user_ids IS NULL OR $3 = ANY(user_ids))
      ORDER BY id LIMIT ${LIMIT}`,
    [after, range.last, userId]
  );
  return {
    last: rows.length === LIMIT ? rows[LIMIT - 1].id : range.last,
    events: rows.map(({ type, data }) => ({ type, data: JSON.parse(data) })),
  };
}

module.exports = { broadcast, changesAfter };
