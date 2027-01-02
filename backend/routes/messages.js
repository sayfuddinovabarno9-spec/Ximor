const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { cleanImages } = require('../images');
const { broadcast } = require('../liveEvents');

const router = express.Router();

function cleanMessage(value) {
  return String(value || '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, 4000);
}

// Only the two people in the chat are told that it changed.
async function announce(conversationId) {
  await broadcast('messages', { conversationId }, await db.getConversationMembers(conversationId));
}

router.use(requireAuth);

// GET /api/messages/users?q= — users available for a new conversation
router.get('/users', async (req, res, next) => {
  try {
    const users = await db.getChatUsers(req.user.id, req.query.q || '');
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages/conversations — current user's conversation list
router.get('/conversations', async (req, res, next) => {
  try {
    const conversations = await db.getConversationsForUser(req.user.id);
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/conversations — start or reopen a direct chat
router.post('/conversations', async (req, res, next) => {
  try {
    const userId = Number(req.body?.userId);
    const conversation = await db.getOrCreateConversation(req.user.id, userId);
    if (!conversation) {
      return res.status(400).json({ error: "Suhbat uchun boshqa foydalanuvchini tanlang" });
    }
    res.json({ ok: true, conversation });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages/conversations/:id/messages — messages in one conversation
router.get('/conversations/:id/messages', async (req, res, next) => {
  try {
    const conversationId = Number(req.params.id);
    const messages = await db.getConversationMessages(conversationId, req.user.id, {
      before: req.query.before,
      limit: req.query.limit,
    });
    if (!messages) return res.status(404).json({ error: 'Suhbat topilmadi' });
    const newlyRead = await db.markConversationRead(conversationId, req.user.id);
    if (newlyRead > 0) await announce(conversationId);
    const conversation = await db.getConversationForUser(conversationId, req.user.id);
    res.json({ messages, conversation });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/conversations/:id/messages — send a message
router.post('/conversations/:id/messages', async (req, res, next) => {
  try {
    const body = cleanMessage(req.body?.body);
    const images = cleanImages(req.body?.images, 'Xabar rasmi');
    if (!body && images.length === 0) return res.status(400).json({ error: 'Xabar matni yoki rasm kerak' });

    const conversationId = Number(req.params.id);
    const replyTo = Number(req.body?.replyTo);
    const replyToId = Number.isInteger(replyTo) && replyTo > 0 && replyTo < 2 ** 31 ? replyTo : null;
    const message = await db.sendConversationMessage(conversationId, req.user.id, body, images, replyToId);
    if (!message) return res.status(404).json({ error: 'Suhbat topilmadi' });

    const conversation = await db.getConversationForUser(conversationId, req.user.id);
    // New messages are counted on the Messages tab only; the bell is for the forum.
    await announce(conversationId);

    res.json({ ok: true, message, conversation });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/conversations/:id/read — mark messages as read
router.post('/conversations/:id/read', async (req, res, next) => {
  try {
    const newlyRead = await db.markConversationRead(Number(req.params.id), req.user.id);
    if (newlyRead > 0) await announce(Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
