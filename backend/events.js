// Calendar of olympiads, conferences and exhibitions (the Tadbirlar page).
const EVENT_TYPES = ['olympiad', 'conference', 'exhibition', 'other'];
const LANGS = ['uz', 'ru', 'en'];

function badRequest(message) {
  return Object.assign(new Error(message), { status: 400 });
}

function text(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function translated(value, max) {
  const source = value && typeof value === 'object' ? value : { uz: value };
  const result = {};
  for (const lang of LANGS) {
    const clean = text(source[lang], max);
    if (clean) result[lang] = clean;
  }
  return result;
}

function date(value, label) {
  if (value == null || value === '') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  const parsed = match && new Date(`${value}T00:00:00Z`);
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw badRequest(`${label} noto'g'ri`);
  }
  return value;
}

function webLink(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString().slice(0, 500);
  } catch { /* reported below */ }
  throw badRequest("Sayt havolasi noto'g'ri");
}

function cleanEvent(body = {}) {
  const event = {
    type: EVENT_TYPES.includes(body.type) ? body.type : 'other',
    title: translated(body.title, 160),
    description: translated(body.description, 600),
    location: translated(body.location, 120),
    start_date: date(body.start_date, 'Boshlanish sanasi'),
    end_date: date(body.end_date, 'Tugash sanasi'),
    month_only: Boolean(body.month_only),
    registration_deadline: date(body.registration_deadline, "Ro'yxatdan o'tish muddati"),
    online: Boolean(body.online),
    in_uzbekistan: Boolean(body.in_uzbekistan),
    url: webLink(body.url),
  };
  if (!event.title.uz) throw badRequest('Tadbir nomini yozing');
  if (!event.start_date) { event.end_date = null; event.month_only = false; }
  if (event.month_only) event.end_date = null;
  if (event.end_date && event.end_date < event.start_date) {
    throw badRequest('Tugash sanasi boshlanish sanasidan oldin');
  }
  if (event.end_date === event.start_date) event.end_date = null;
  return event;
}

function nextDay(day) {
  const value = new Date(`${day}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

const compactDay = (day) => day.replace(/-/g, '');
const icsText = (value) => String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');

// Calendar files allow at most 75 bytes per line.
function fold(line) {
  const parts = [];
  let current = '';
  for (const char of line) {
    if (Buffer.byteLength(current + char) > (parts.length ? 74 : 75)) { parts.push(current); current = ''; }
    current += char;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

function toIcs(event, lang = 'uz') {
  const pick = (field) => field[lang] || field.uz || '';
  const details = [pick(event.description), event.url].filter(Boolean).join('\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//chemolymp.uz//Tadbirlar//UZ', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:event-${event.id}@chemolymp.uz`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${compactDay(event.start_date)}`,
    `DTEND;VALUE=DATE:${compactDay(nextDay(event.end_date || event.start_date))}`,
    `SUMMARY:${icsText(pick(event.title))}`,
    pick(event.location) && `LOCATION:${icsText(pick(event.location))}`,
    details && `DESCRIPTION:${icsText(details)}`,
    event.url && `URL:${event.url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(pick(event.title))}`, 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).map(fold).join('\r\n') + '\r\n';
}

module.exports = { EVENT_TYPES, cleanEvent, toIcs, badRequest };
