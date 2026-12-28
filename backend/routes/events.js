const express = require('express');
const db = require('../db');
const { toIcs } = require('../events');

const router = express.Router();

router.get('/', async (_req, res) => {
  res.json(await db.getEvents());
});

// A real calendar file from the server: iPhones open it straight in Calendar.
router.get('/:id/calendar.ics', async (req, res) => {
  const event = /^\d{1,9}$/.test(req.params.id) ? await db.getEvent(Number(req.params.id)) : null;
  if (!event || !event.start_date || event.month_only) return res.status(404).json({ error: 'Tadbir topilmadi' });
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="chemolymp-${event.id}.ics"`);
  res.send(toIcs(event, ['uz', 'ru', 'en'].includes(req.query.lang) ? req.query.lang : 'uz'));
});

module.exports = router;
