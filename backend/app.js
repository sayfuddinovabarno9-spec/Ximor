require('dotenv').config({ quiet: true });

const express           = require('express');
const db                = require('./db');
const forumRoutes         = require('./routes/forum');
const authRoutes          = require('./routes/auth');
const usersRoutes         = require('./routes/users');
const tournamentsRoutes   = require('./routes/tournaments');
const leaderboardRoutes   = require('./routes/leaderboard');
const notificationsRoutes = require('./routes/notifications');
const newsRoutes           = require('./routes/news');
const eventsRoutes         = require('./routes/events');
const adminRoutes          = require('./routes/admin');
const messagesRoutes       = require('./routes/messages');
const imagesRoutes         = require('./routes/images');
const battleRoutes         = require('./routes/battle');

const app  = express();

app.set('trust proxy', 1);

const ALLOWED_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const CUSTOM_FRONTEND_ORIGINS = new Set([
  'https://chemolymp.uz',
  'https://www.chemolymp.uz',
]);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  return origin === ALLOWED_ORIGIN
    || CUSTOM_FRONTEND_ORIGINS.has(origin)
    || origin.endsWith('.vercel.app')
    || origin.startsWith('http://localhost');
}

// Manual CORS middleware — avoids Express 5 path-to-regexp wildcard issues
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
    return res.status(200).end();
  }
  next();
});

app.use(express.json({ limit: '4.5mb' }));

app.use('/api/auth',          authRoutes);
app.use('/api/forum',         forumRoutes);
app.use('/api/users',         usersRoutes);
app.use('/api/tournaments',   tournamentsRoutes);
app.use('/api/leaderboard',   leaderboardRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/news',          newsRoutes);
app.use('/api/events',        eventsRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/messages',      messagesRoutes);
app.use('/api/images',        imagesRoutes);
app.use('/api/battle',        battleRoutes);

app.get('/api/health', async (_req, res) => {
  const ready = await db.pool.query('SELECT 1').then(() => true, () => false);
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'error', service: 'chemolymp-backend', db: ready });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'not found' }));

app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 413 ? 'Rasmlar hajmi juda katta' : status === 500 ? 'Server xatosi' : err.message });
});

module.exports = app;
