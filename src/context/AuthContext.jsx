import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLanguage } from './LanguageContext';

const API = ''; // the API is on the same address as the site
const STORAGE_KEY = 'ximor_token';

const AuthContext = createContext(null);

function normalizeUser(value) {
  if (!value) return null;
  let interests = [];
  if (Array.isArray(value.interests)) {
    interests = value.interests;
  } else if (typeof value.interests === 'string') {
    try { interests = JSON.parse(value.interests); } catch { interests = []; }
  }
  return {
    id: value.id,
    username: value.username,
    email: value.email || '',
    name: value.name,
    initials: value.initials,
    role: value.role,
    is_admin: Boolean(value.is_admin),
    is_moderator: Boolean(value.is_moderator),
    permissions: Array.isArray(value.permissions) ? value.permissions : [],
    bio: value.bio || '',
    avatar_url: value.avatar_url || '',
    cover_url: value.cover_url || '',
    headline: value.headline || '',
    location: value.location || '',
    website: value.website || '',
    study_goal: value.study_goal || '',
    interests,
  };
}

export function AuthProvider({ children }) {
  const { t } = useLanguage();
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user,  setUser]  = useState(() => {
    try {
      const t = localStorage.getItem(STORAGE_KEY);
      if (!t) return null;
      // Decode JWT payload (no verification — server does that)
      const payload = JSON.parse(atob(t.split('.')[1]));
      return normalizeUser({
        id: payload.id,
        username: payload.username,
        email: payload.email || '',
        name: payload.name,
        initials: payload.initials,
        role: payload.role,
        is_admin: Boolean(payload.is_admin),
        is_moderator: Boolean(payload.is_moderator),
      });
    } catch { return null; }
  });

  // On mount, verify stored token against the server; clear if expired/invalid
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${stored}` } })
      .then(async r => {
        if (r.ok) { setUser(normalizeUser(await r.json())); return; }
        // Only a refused session signs the person out, not a server that is down.
        if (r.status !== 401 && r.status !== 403) return;
        localStorage.removeItem(STORAGE_KEY);
        setToken(null);
        setUser(null);
      })
      .catch(() => {});
  }, []);

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem(STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(normalizeUser(newUser));
  }, []);

  const refreshUser = useCallback(async () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const res = await fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${stored}` },
    });
    if (!res.ok) throw new Error('refresh failed');
    const data = await res.json();
    const next = normalizeUser(data);
    setUser(next);
    return next;
  }, []);

  const updateLocalUser = useCallback((nextUser) => {
    setUser(normalizeUser(nextUser));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Show server errors in the site's language when we recognise their code.
  const authError = useCallback((data, fallback) => {
    const key = `auth.err_${data.code}`;
    const text = data.code ? t(key) : key;
    return new Error(text !== key ? text : data.error || t(fallback));
  }, [t]);

  const register = useCallback(async (username, name, password, email) => {
    const res  = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, name, password, email }),
    });
    const data = await res.json();
    if (!res.ok) throw authError(data, 'auth.registerError');
    saveSession(data.token, data.user);
    return data.user;
  }, [authError, saveSession]);

  const login = useCallback(async (email, password) => {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw authError(data, 'auth.loginError');
    saveSession(data.token, data.user);
    return data.user;
  }, [authError, saveSession]);

  const loginWithGoogle = useCallback(async (credential) => {
    const res  = await fetch(`${API}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    const data = await res.json();
    if (!res.ok) throw authError(data, 'auth.loginError');
    saveSession(data.token, data.user);
    return data.user;
  }, [authError, saveSession]);

  const forgotPassword = useCallback(async (email, language) => {
    const res  = await fetch(`${API}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, language }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw authError(data, 'auth.resetError');
  }, [authError]);

  const resetPassword = useCallback(async (resetToken, password) => {
    const res  = await fetch(`${API}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw authError(data, 'auth.resetError');
    saveSession(data.token, data.user);
    return data.user;
  }, [authError, saveSession]);

  /** Attach auth header to fetch options */
  const authHeaders = useCallback(() =>
    token ? { Authorization: `Bearer ${token}` } : {}
  , [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, register, loginWithGoogle, forgotPassword, resetPassword, logout, authHeaders, refreshUser, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside <AuthProvider>');
  return ctx;
}
