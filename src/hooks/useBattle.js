import { useCallback, useEffect, useRef, useState } from 'react';

const STORE = 'jang';
const readKeys = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; } };
const saveKeys = (keys) => { try { if (keys) localStorage.setItem(STORE, JSON.stringify(keys)); else localStorage.removeItem(STORE); } catch { /* private mode */ } };

async function call(path, keys, body) {
  const headers = { ...(body && { 'Content-Type': 'application/json' }), ...(keys?.host && { 'X-Battle-Host': keys.host }), ...(keys?.player && { 'X-Battle-Player': keys.player }) };
  const response = await fetch(`/api/battle${path}`, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (response?.ok && data) return data;
  throw Object.assign(new Error('battle'), { code: data?.code || 'net' });
}

// The room this browser is in: { code, host?, player? }, its live state and the actions.
export default function useBattle() {
  const [keys, setKeys] = useState(readKeys);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);
  const latest = useRef(0);
  const loaded = useRef(false);

  const keep = useCallback((next) => { saveKeys(next); setKeys(next); if (!next) { setRoom(null); loaded.current = false; } }, []);
  const refresh = useCallback(async () => {
    if (!keys) return;
    latest.current += 1;
    const mine = latest.current;
    try {
      const next = await call(`/${keys.code}`, keys);
      if (mine !== latest.current) return; // a newer answer is on its way
      loaded.current = true;
      setRoom({ ...next, until: Date.now() + next.left });
      setError((current) => (current === 'net' ? null : current));
    } catch (problem) {
      if (mine !== latest.current) return;
      const left = ['gone', 'out'].includes(problem.code);
      setError(left && !loaded.current ? null : problem.code); // an old room from another day is dropped quietly
      if (left) keep(null);
    }
  }, [keys, keep]);

  const state = room?.state;
  useEffect(() => {
    if (!keys) return undefined;
    let timer;
    let stopped = false;
    const tick = async () => {
      if (!document.hidden) await refresh();
      if (!stopped) timer = setTimeout(tick, state === 'end' ? 4000 : 2500);
    };
    tick();
    const wake = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', wake);
    return () => { stopped = true; clearTimeout(timer); document.removeEventListener('visibilitychange', wake); };
  }, [keys, refresh, state]);

  const act = useCallback(async (path, body = {}) => {
    try {
      const result = await call(`/${keys.code}/${path}`, keys, body);
      setError(null);
      refresh();
      return result;
    } catch (problem) { setError(problem.code); refresh(); return null; }
  }, [keys, refresh]);

  const create = useCallback(async (options) => {
    try { setError(null); keep(await call('', null, options)); } catch (problem) { setError(problem.code); }
  }, [keep]);
  const join = useCallback(async (code, name) => {
    if (!/^\d{6}$/.test(code)) return setError('code');
    try {
      setError(null);
      const joined = await call(`/${code}/join`, null, { name });
      return keep({ ...(keys?.code === code ? keys : {}), ...joined });
    } catch (problem) { return setError(problem.code); }
  }, [keep, keys]);

  const leave = useCallback(() => {
    if (keys?.player) call(`/${keys.code}/leave`, keys, {}).catch(() => {});
    latest.current += 1; // ignore an answer that is still on its way
    setError(null);
    keep(null);
  }, [keep, keys]);

  return { keys, room, error, act, create, join, leave };
}
