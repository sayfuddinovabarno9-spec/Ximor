// Class battle: one room, one set of unlabelled flasks, everybody solves it at the same time.
// The set stays on the server. Players only get what each mixture looks like.
const crypto = require('crypto');
const { pool } = require('./db');

// Shared with the site. Loaded on first use, so a problem here can't stop the rest of the API.
const chemistry = () => import('../src/utils/flaskLab.mjs');

const SIZES = [4, 5, 6];
const MINUTES = [5, 10, 15];
const MAX_PLAYERS = 60;
const KEEP = "INTERVAL '12 hours'";

const hash = (token) => crypto.createHash('sha256').update(String(token || '')).digest('hex');
const newToken = () => crypto.randomBytes(18).toString('base64url');
const pick = (value, allowed) => (allowed.includes(Number(value)) ? Number(value) : allowed[0]);
const fail = (code, status = 409) => Object.assign(new Error(code), { battle: code, status });
const cleanName = (value) => String(value || '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();

// Fewer tests and less time give more points; a solved set is never worth less than 100.
const pointsFor = (score, share) => Math.max(100, Math.round(1000 - 40 * score - 300 * Math.min(1, Math.max(0, share))));

// Every change locks the room first, so two requests can't both be "the last one to finish".
async function inRoom(code, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [room] } = await client.query(
      `SELECT *, (state = 'play' AND ends_at > clock_timestamp()) AS running,
              (EXTRACT(EPOCH FROM clock_timestamp() - started_at) * 1000)::INTEGER AS elapsed
       FROM battle_rooms WHERE code = $1 AND created_at > NOW() - ${KEEP} FOR UPDATE`, [code]
    );
    if (!room) throw fail('gone', 404);
    const result = await work(client, room);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const asHost = (code, token, work) => inRoom(code, (client, room) => {
  if (room.host_hash !== hash(token)) throw fail('out', 403);
  return work(client, room);
});

const asPlayer = (code, token, work) => inRoom(code, async (client, room) => {
  const { rows: [player] } = await client.query('SELECT * FROM battle_players WHERE code = $1 AND token_hash = $2', [code, hash(token)]);
  if (!player) throw fail('out', 403);
  if (!room.running) throw fail('over');
  if (player.solved_ms !== null) throw fail('solved');
  return work(client, room, player);
});

async function createRoom({ size, minutes }) {
  await pool.query(`DELETE FROM battle_rooms WHERE created_at <= NOW() - ${KEEP}`);
  const host = newToken();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = String(crypto.randomInt(100000, 1000000));
    const { rowCount } = await pool.query(
      'INSERT INTO battle_rooms (code, host_hash, size, minutes) VALUES ($1, $2, $3, $4) ON CONFLICT (code) DO NOTHING',
      [code, hash(host), pick(size, SIZES), pick(minutes, MINUTES)]
    );
    if (rowCount) return { code, host };
  }
  throw new Error('No free room code');
}

const join = (code, rawName) => inRoom(code, async (client) => {
  const name = cleanName(rawName);
  if (!name) throw fail('name', 400);
  const { rows } = await client.query('SELECT name FROM battle_players WHERE code = $1', [code]);
  if (rows.length >= MAX_PLAYERS) throw fail('full');
  if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase())) throw fail('taken');
  const player = newToken();
  await client.query('INSERT INTO battle_players (code, token_hash, name) VALUES ($1, $2, $3)', [code, hash(player), name]);
  return { code, player };
});

const start = (code, token, options) => asHost(code, token, async (client, room) => {
  if (room.running) throw fail('running');
  const { rows: [{ n }] } = await client.query('SELECT COUNT(*)::INTEGER AS n FROM battle_players WHERE code = $1', [code]);
  if (!n) throw fail('empty');
  const { newSet } = await chemistry();
  const size = pick(options.size ?? room.size, SIZES);
  const minutes = pick(options.minutes ?? room.minutes, MINUTES);
  const same = (set) => room.flasks && [...set].sort().join() === [...room.flasks].sort().join();
  let flasks = newSet(size);
  while (same(flasks)) flasks = newSet(size); // a new round brings new substances
  await client.query("UPDATE battle_players SET tests = '[]', fails = 0, solved_ms = NULL, won = 0 WHERE code = $1", [code]);
  await client.query(
    `UPDATE battle_rooms SET state = 'play', round = round + 1, size = $2, minutes = $3, flasks = $4,
       started_at = clock_timestamp(), ends_at = clock_timestamp() + make_interval(mins => $3) WHERE code = $1`,
    [code, size, minutes, JSON.stringify(flasks)]
  );
});

const finish = (code, token) => asHost(code, token, (client, room) => room.running && client.query("UPDATE battle_rooms SET state = 'end' WHERE code = $1", [code]));

async function endIfAllSolved(client, code) {
  const { rows } = await client.query('SELECT 1 FROM battle_players WHERE code = $1 LIMIT 1', [code]);
  if (!rows.length) return; // an empty room waits for new players
  await client.query(
    `UPDATE battle_rooms SET state = 'end' WHERE code = $1 AND state = 'play'
       AND NOT EXISTS (SELECT 1 FROM battle_players WHERE code = $1 AND solved_ms IS NULL)`, [code]
  );
}

const remove = (code, token, id) => asHost(code, token, async (client) => {
  await client.query('DELETE FROM battle_players WHERE code = $1 AND id = $2', [code, Number(id) || 0]);
  await endIfAllSolved(client, code);
});

const leave = (code, token) => inRoom(code, async (client) => {
  await client.query('DELETE FROM battle_players WHERE code = $1 AND token_hash = $2', [code, hash(token)]);
  await endIfAllSolved(client, code);
});

const mixPair = (code, token, one, two) => asPlayer(code, token, async (client, room, player) => {
  const [a, b] = [one, two].map(Number).sort((x, y) => x - y);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || a < 0 || b >= room.size) throw fail('pair', 400);
  const key = `${a}-${b}`;
  if (!player.tests.includes(key)) {
    await client.query('UPDATE battle_players SET tests = tests || $2::JSONB WHERE id = $1', [player.id, JSON.stringify([key])]);
  }
  const { mixAny } = await chemistry();
  return { key, effect: mixAny(room.flasks[a], room.flasks[b]).effect };
});

const check = (code, token, names) => asPlayer(code, token, async (client, room, player) => {
  const complete = Array.isArray(names) && names.length === room.size && new Set(names).size === room.size
    && names.every((name) => room.flasks.includes(name));
  if (!complete) throw fail('names', 400);
  const right = room.flasks.filter((id, index) => names[index] === id).length;
  if (right < room.size) {
    await client.query('UPDATE battle_players SET fails = fails + 1 WHERE id = $1', [player.id]);
    return { right, solved: false };
  }
  const won = pointsFor(player.tests.length + player.fails, room.elapsed / (room.minutes * 60000));
  await client.query('UPDATE battle_players SET solved_ms = $2, won = $3, points = points + $3 WHERE id = $1', [player.id, room.elapsed, won]);
  await endIfAllSolved(client, code);
  return { right, solved: true, won };
});

// What a phone or the class screen shows. Nothing here gives the answer away before the end.
async function view(code, { host, player }) {
  const { rows } = await pool.query(
    `SELECT r.*, (r.state = 'play' AND r.ends_at > NOW()) AS running,
            GREATEST(0, EXTRACT(EPOCH FROM r.ends_at - NOW()) * 1000)::INTEGER AS left_ms,
            p.id, p.name, p.points, p.won, p.tests, p.fails, p.solved_ms, p.token_hash
     FROM battle_rooms r LEFT JOIN battle_players p ON p.code = r.code
     WHERE r.code = $1 AND r.created_at > NOW() - ${KEEP} ORDER BY p.points DESC, p.id`, [code]
  );
  const room = rows[0];
  if (!room) throw fail('gone', 404);
  const players = rows.filter((row) => row.id !== null);
  const isHost = Boolean(host) && room.host_hash === hash(host);
  const mine = player ? players.find((row) => row.token_hash === hash(player)) : null;
  if (!isHost && !mine) throw fail('out', 403);

  const { SOLUTIONS, mixAny } = await chemistry();
  const state = room.state === 'play' && !room.running ? 'end' : room.state;
  const flasks = room.flasks || [];
  const known = SOLUTIONS.filter((item) => flasks.includes(item.id));
  return {
    code, state, round: room.round, size: room.size, minutes: room.minutes, left: state === 'play' ? room.left_ms : 0, host: isHost,
    given: known.map((item) => item.id),
    colours: flasks.map((id) => known.find((item) => item.id === id).coloured || null),
    answer: state === 'end' ? flasks : null,
    players: players.map((row) => ({
      id: row.id, name: row.name, points: row.points, won: row.won, score: row.tests.length + row.fails, solved: row.solved_ms,
    })),
    me: mine ? {
      id: mine.id, fails: mine.fails, solved: mine.solved_ms !== null, won: mine.won,
      results: Object.fromEntries(mine.tests.map((key) => {
        const [a, b] = key.split('-').map(Number);
        return [key, mixAny(flasks[a], flasks[b]).effect];
      })),
    } : null,
  };
}

module.exports = { createRoom, join, start, finish, remove, leave, mixPair, check, view, pointsFor };
