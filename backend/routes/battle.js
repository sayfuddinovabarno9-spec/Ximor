const express = require('express');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const battle = require('../battle');
const PostgresStore = require('../rateLimitStore');

const router = express.Router();
const visitorKey = (req) => ipKeyGenerator(String(req.headers['x-real-ip'] || req.ip || ''));
const limit = (name, minutes, max) => rateLimit({
  store: new PostgresStore(name), windowMs: minutes * 60 * 1000, max, standardHeaders: true, legacyHeaders: false,
  keyGenerator: visitorKey, message: { error: "Juda ko'p urinish", code: 'busy' },
});
const keys = (req) => ({ host: req.get('x-battle-host'), player: req.get('x-battle-player') });

router.param('code', (req, res, next, code) => (/^\d{6}$/.test(code) ? next() : res.status(404).json({ error: 'gone', code: 'gone' })));

router.post('/', limit('battle-new', 60, 40), async (req, res) => res.status(201).json(await battle.createRoom(req.body || {})));
// Several classes may share one school address; the limit still makes guessing codes pointless.
router.post('/:code/join', limit('battle-join', 10, 300), async (req, res) => res.status(201).json(await battle.join(req.params.code, req.body?.name)));
router.get('/:code', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(await battle.view(req.params.code, keys(req)));
});
const action = (path, run) => router.post(`/:code/${path}`, async (req, res) => res.json(await run(req.params.code, keys(req), req.body || {}) || { ok: true }));
action('start', async (code, key, body) => { await battle.start(code, key.host, body); });
action('finish', async (code, key) => { await battle.finish(code, key.host); });
action('remove', async (code, key, body) => { await battle.remove(code, key.host, body.id); });
action('leave', async (code, key) => { await battle.leave(code, key.player); });
action('mix', (code, key, body) => battle.mixPair(code, key.player, body.a, body.b));
action('check', (code, key, body) => battle.check(code, key.player, body.names));

router.use((err, _req, res, next) => (err.battle ? res.status(err.status).json({ error: err.battle, code: err.battle }) : next(err)));

module.exports = router;
