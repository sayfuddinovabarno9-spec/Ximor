const crypto    = require('crypto');
const express   = require('express');
const bcrypt    = require('bcryptjs');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const db        = require('../db');
const mailer    = require('../mailer');
const PostgresStore = require('../rateLimitStore');
const { inBackground } = require('../background');
const { checkPassword } = require('../passwordPolicy');
const { sign, requireAuth } = require('../middleware/auth');

const router = express.Router();
const DEFAULT_OWNER_ADMIN_EMAILS = ['nuriddinzamolitdinov@gmail.com'];

function staffEmailList(value) {
  return String(value || '')
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);
}

function ownerAdminEmails() {
  return [
    ...DEFAULT_OWNER_ADMIN_EMAILS,
    ...staffEmailList(process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL),
    ...staffEmailList(process.env.OWNER_ADMIN_EMAILS || process.env.OWNER_ADMIN_EMAIL),
  ];
}

async function publicUser(user) {
  let interests = [];
  if (Array.isArray(user.interests)) {
    interests = user.interests;
  } else if (typeof user.interests === 'string') {
    try { interests = JSON.parse(user.interests); } catch { interests = []; }
  }
  return {
    id: user.id,
    username: user.username,
    email: user.email || '',
    name: user.name,
    initials: user.initials,
    role: user.role,
    score: user.score,
    is_admin: Boolean(user.is_admin),
    is_moderator: Boolean(user.is_moderator),
    bio: user.bio || '',
    avatar_url: user.avatar_url || '',
    cover_url: user.cover_url || '',
    headline: user.headline || '',
    location: user.location || '',
    website: user.website || '',
    study_goal: user.study_goal || '',
    interests,
    permissions: await db.getUserPermissionKeys(user),
  };
}

function signUser(user) {
  return sign({
    id: user.id,
    username: user.username,
    email: user.email || '',
    name: user.name,
    initials: user.initials,
    role: user.role,
    is_admin: Boolean(user.is_admin),
    is_moderator: Boolean(user.is_moderator),
  });
}

// Vercel passes the visitor's address in X-Real-IP; req.ip there can be one of its own proxies,
// which would make unrelated visitors share a limit.
const visitorKey = req => ipKeyGenerator(String(req.headers['x-real-ip'] || req.ip || ''));

// Room for a whole class signing up from one school network.
const registerLimiter = rateLimit({
  store: new PostgresStore('register'),
  windowMs: 60 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false,
  keyGenerator: visitorKey,
  message: { error: "Juda ko'p urinish. 1 soatdan keyin qayta urinib ko'ring.", code: 'too_many' },
});

const loginLimiter = rateLimit({
  store: new PostgresStore('login'),
  windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
  keyGenerator: visitorKey,
  skipSuccessfulRequests: true,
  message: { error: "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.", code: 'too_many_login' },
});

// Keyed by email, so one person's requests never use up another person's limit.
const forgotLimiter = rateLimit({
  store: new PostgresStore('forgot'),
  windowMs: 60 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false,
  keyGenerator: req => String(req.body?.email || '').toLowerCase().trim(),
  message: { error: "Juda ko'p urinish. 1 soatdan keyin qayta urinib ko'ring.", code: 'too_many' },
});

const PASSWORD_ERRORS = {
  short_password: "Parol kamida 8 ta belgi bo'lishi kerak",
  weak_password: "Bu parol juda oson. Boshqasini tanlang.",
};

const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', registerLimiter, async (req, res) => {
  const { username, name, password, email } = req.body || {};

  if (!username || !name || !password || !email)
    return res.status(400).json({ error: "email, username, name va password kerak" });
  if (username.length < 3)
    return res.status(400).json({ error: "Username kamida 3 ta belgi bo'lishi kerak", code: 'username_short' });
  if (!/^[a-z0-9_.-]+$/i.test(username))
    return res.status(400).json({ error: "Username faqat harf, raqam, _ . - belgisi bo'lishi mumkin", code: 'username_chars' });
  const problem = checkPassword(password, { username: String(username), email: String(email) });
  if (problem) return res.status(400).json({ error: PASSWORD_ERRORS[problem], code: problem });
  if (name.trim().length < 2)
    return res.status(400).json({ error: "Ism kamida 2 ta belgi bo'lishi kerak", code: 'name_short' });
  const normalizedEmail = String(email || '').toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
    return res.status(400).json({ error: "Email manzili noto'g'ri", code: 'bad_email' });

  const hash     = await bcrypt.hash(password, 10);
  const initials = name.trim().split(/\s+/).map(w => w[0]?.toUpperCase()).join('').slice(0, 2) || 'AN';
  const user     = await db.createUser({
    username: username.toLowerCase().trim(),
    name:     name.trim().slice(0, 80),
    initials,
    password: hash,
    email:    normalizedEmail,
  });

  if (!user) return res.status(409).json({ error: "Bu username yoki email band, boshqasini tanlang", code: 'taken' });

  await db.bootstrapConfiguredStaff();
  await db.markUserSeen(user.id);
  const sessionUser = await db.getUserById(user.id) || user;
  const token = signUser(sessionUser);
  res.json({ token, user: await publicUser(sessionUser) });
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', loginLimiter, async (req, res) => {
  const { email, username, password } = req.body || {};
  const normalizedEmail = String(email || username || '').toLowerCase().trim();
  if (!normalizedEmail || !password)
    return res.status(400).json({ error: "email va password kerak" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
    return res.status(400).json({ error: "Email manzili noto'g'ri" });

  const user = await db.getUserByEmail(normalizedEmail);
  if (!user) return res.status(401).json({ error: "Foydalanuvchi topilmadi", code: 'no_user' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Parol noto'g'ri", code: 'wrong_password' });
  if (user.banned_at) return res.status(403).json({ error: 'Hisob bloklangan', code: 'banned' });

  await db.markUserSeen(user.id);
  const token = signUser(user);
  res.json({ token, user: await publicUser(user) });
});

// ── POST /api/auth/forgot-password ────────────────────────────────────────────
// Answers the same way whether or not the email is registered.
router.post('/forgot-password', forgotLimiter, async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: "Email manzili noto'g'ri", code: 'bad_email' });

  const canSend = mailer.isConfigured();
  const user = await db.getUserByEmail(email);
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await db.savePasswordReset(user.id, hashToken(token));
    const origin = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
    // The token sits in the #fragment, which browsers never send to servers.
    const link = `${origin}/forum#reset=${token}`;
    if (canSend) {
      // Not awaited: a slower answer would show that the email is registered.
      inBackground(mailer.sendPasswordReset({ to: user.email, link, language: req.body?.language }), 'Password reset email failed');
    } else {
      // Until email is set up, the site owner can take the link from the server logs.
      console.warn(`RESEND_API_KEY / MAIL_FROM not set. Password reset link for user #${user.id}: ${link}`);
    }
  }
  if (!canSend)
    return res.status(503).json({ error: "Email yuborish hali sozlanmagan. Administratorga murojaat qiling.", code: 'mail_off' });
  res.json({ ok: true });
});

// ── POST /api/auth/reset-password ─────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body || {};
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token))
    return res.status(400).json({ error: "Havola eskirgan yoki ishlatilgan", code: 'bad_link' });

  const owner = await db.getUserByResetToken(hashToken(token));
  if (!owner) return res.status(400).json({ error: "Havola eskirgan yoki ishlatilgan", code: 'bad_link' });
  const problem = checkPassword(password, { username: owner.username, email: owner.email || '' });
  if (problem) return res.status(400).json({ error: PASSWORD_ERRORS[problem], code: problem });

  const done = await db.resetPasswordByToken(hashToken(token), await bcrypt.hash(password, 10));
  if (!done) return res.status(400).json({ error: "Havola eskirgan yoki ishlatilgan", code: 'bad_link' });

  const user = await db.getUserById(done.id);
  if (user.banned_at) return res.status(403).json({ error: 'Hisob bloklangan', code: 'banned' });
  await db.markUserSeen(user.id);
  res.json({ token: signUser(user), user: await publicUser(user) });
});

// ── POST /api/auth/google ─────────────────────────────────────────────────────
// Body: { credential } — the ID token from Google Identity Services.
// Signs in the account with the same (Google-verified) email, or creates one.
router.post('/google', loginLimiter, async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(503).json({ error: "Google orqali kirish hali sozlanmagan" });
  const credential = String(req.body?.credential || '');
  if (!credential) return res.status(400).json({ error: 'Google token kerak' });

  let info;
  try {
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!r.ok) return res.status(401).json({ error: "Google token noto'g'ri" });
    info = await r.json();
  } catch {
    return res.status(502).json({ error: "Google bilan bog'lanib bo'lmadi" });
  }

  const issuerOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  const verified = info.email_verified === true || info.email_verified === 'true';
  if (info.aud !== clientId || !issuerOk || !verified || Number(info.exp) * 1000 < Date.now())
    return res.status(401).json({ error: "Google token noto'g'ri" });

  const email = String(info.email || '').toLowerCase().trim();
  const sub = String(info.sub || '');
  if (!sub || !email) return res.status(401).json({ error: "Google token noto'g'ri" });
  const randomPassword = () => bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);

  let user = await db.getUserByGoogleSub(sub);
  if (!user) {
    user = await db.getUserByEmail(email);
    if (user) {
      // Sign-up doesn't verify emails, so whoever set this password may not own the address.
      // A password set through an emailed reset link does prove ownership and is kept.
      const ownerProven = !user.google_sub && Boolean(user.password_changed_at);
      await db.linkGoogleAccount(user.id, sub, ownerProven ? null : await randomPassword());
    }
  }

  if (!user) {
    const name = String(info.name || email.split('@')[0]).trim().slice(0, 80) || 'Kimyogar';
    const initials = name.split(/\s+/).map(w => w[0]?.toUpperCase()).join('').slice(0, 2) || 'KG';
    const base = (email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.-]/g, '') || 'user').slice(0, 20).padEnd(3, '0');
    const password = await randomPassword();
    for (let i = 0; i < 5 && !user; i++) {
      const username = i === 0 ? base : `${base}${Math.floor(1000 + Math.random() * 9000)}`;
      user = await db.createUser({ username, name, initials, password, email });
    }
    if (!user) return res.status(409).json({ error: "Hisob yaratib bo'lmadi, qayta urinib ko'ring" });
    await db.linkGoogleAccount(user.id, sub);
    await db.bootstrapConfiguredStaff();
    user = await db.getUserById(user.id) || user;
  }

  if (user.banned_at) return res.status(403).json({ error: 'Hisob bloklangan' });
  await db.markUserSeen(user.id);
  res.json({ token: signUser(user), user: await publicUser(user) });
});

// ── POST /api/auth/bootstrap-admin ────────────────────────────────────────────
router.post('/bootstrap-admin', requireAuth, async (req, res) => {
  const setupCode = process.env.ADMIN_SETUP_CODE || process.env.ADMIN_BOOTSTRAP_CODE || '';
  const hasAdmin = await db.hasAnyAdmin();
  const currentUser = await db.getUserById(req.user.id);
  const currentEmail = String(currentUser?.email || '').toLowerCase();
  const isOwnerAdminEmail = currentEmail && ownerAdminEmails().includes(currentEmail);

  if (hasAdmin && !isOwnerAdminEmail) {
    if (!setupCode) return res.status(403).json({ error: 'Admin allaqachon mavjud' });
    if (String(req.body?.code || '') !== setupCode) {
      return res.status(403).json({ error: "Setup kodi noto'g'ri" });
    }
  }

  const promoted = await db.promoteUserToAdmin(req.user.id);
  if (!promoted) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });

  const token = signUser(promoted);
  res.json({ ok: true, token, user: await publicUser(promoted) });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
  const user = await db.getUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json(await publicUser(user));
});

module.exports = router;
