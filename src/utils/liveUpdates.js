// Asks the server what changed since the last check and passes it on to the open page.
// One timer serves the whole tab. It slows down when nobody is using the page and stops
// when the tab is hidden, so the database can sleep.
const ACTIVE_MS = 4000;
const CHAT_MS = 2000;
const QUIET_MS = 30_000;
const QUIET_AFTER = 2 * 60_000;
const STOP_AFTER = 15 * 60_000;

const listeners = new Set();
let last = null;
let timer = null;
let checking = false;
let again = false;
let usedAt = Date.now();

function delay() {
  const idle = Date.now() - usedAt;
  if (document.hidden || idle > STOP_AFTER) return null;
  if (idle > QUIET_AFTER) return QUIET_MS;
  return window.location.pathname.startsWith('/messages') ? CHAT_MS : ACTIVE_MS;
}

function schedule() {
  clearTimeout(timer);
  timer = null;
  const ms = listeners.size ? delay() : null;
  if (ms !== null) timer = setTimeout(check, ms);
}

function emit(type, data) {
  for (const listener of [...listeners]) {
    try { listener(type, data); } catch (err) { console.error(err); }
  }
}

async function check() {
  if (checking) { again = true; return; }
  checking = true;
  clearTimeout(timer);
  timer = null;
  try {
    const first = last === null;
    const token = localStorage.getItem('ximor_token');
    const response = await fetch(`/api/forum/changes${first ? '' : `?after=${last}`}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    last = data.last;
    // Too much was missed to replay it: pages load their content again.
    if (data.reset) emit('reload', null);
    for (const event of data.events) emit(event.type, event.data);
  } catch { /* the next check tries again from the same place */ }
  checking = false;
  if (again) { again = false; check(); } else schedule();
}

function wake() {
  const wasSlow = delay() !== ACTIVE_MS && delay() !== CHAT_MS;
  usedAt = Date.now();
  if (wasSlow && !document.hidden && listeners.size) check();
}

for (const type of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'focus']) {
  window.addEventListener(type, wake, { passive: true, capture: true });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(timer); timer = null; return; }
  usedAt = Date.now();
  if (listeners.size) check();
});

export function isPageInUse() {
  return !document.hidden && Date.now() - usedAt < STOP_AFTER;
}

// The listener gets (type, data). Returns a function that stops it.
export function onLiveUpdate(listener) {
  listeners.add(listener);
  if (listeners.size === 1 && !checking) { last = null; check(); }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { clearTimeout(timer); timer = null; }
  };
}
