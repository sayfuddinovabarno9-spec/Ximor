import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import BrandMark from './BrandMark';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.getElementById('google-gsi');
    if (existing) { existing.addEventListener('load', resolve); existing.addEventListener('error', reject); return; }
    const script = document.createElement('script');
    script.id = 'google-gsi';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function AuthModal({ onClose, onSuccess }) {
  const { login, register, loginWithGoogle } = useAuth();
  const { t, language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const googleRef = useRef(null);
  const [mode, setMode]     = useState('login');
  const [busy, setBusy]     = useState(false);
  const [error, setError]   = useState('');
  const [form, setForm]     = useState({ username: '', name: '', email: '', password: '' });
  const firstRef            = useRef(null);

  useEffect(() => { firstRef.current?.focus(); }, [mode]);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;
    loadGoogleScript().then(() => {
      if (cancelled || !googleRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          setError('');
          setBusy(true);
          try {
            await loginWithGoogle(credential);
            onSuccess?.();
            onClose();
          } catch (err) {
            setError(err.message);
          } finally {
            setBusy(false);
          }
        },
      });
      googleRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleRef.current, {
        type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with',
        width: Math.min(googleRef.current.offsetWidth || 320, 400), locale: language,
      });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [language, loginWithGoogle, onClose, onSuccess]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.username, form.name, form.password, form.email);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m) => { setMode(m); setError(''); };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="auth-modal" onClick={e => e.stopPropagation()} onSubmit={submit}>
        {/* Header */}
        <div className="auth-modal__head">
          <span className="auth-modal__logo"><BrandMark className="auth-brand-logo" variant="mark" alt="" /></span>
          <h2>{mode === 'login' ? t('auth.welcome') : t('auth.createAccount')}</h2>
          <p>{t('auth.subtitle')}</p>
          <button type="button" className="auth-modal__close" aria-label={t('common.close')} onClick={onClose}>×</button>
        </div>

        {GOOGLE_CLIENT_ID && (
          <>
            <div className="auth-modal__google" ref={googleRef} />
            <div className="auth-modal__divider"><span>{t('auth.orEmail')}</span></div>
          </>
        )}

        {/* Tabs */}
        <div className="auth-modal__tabs">
          <button type="button" className={mode === 'login' ? 'is-active' : ''} onClick={() => switchMode('login')}>
            {t('auth.login')}
          </button>
          <button type="button" className={mode === 'register' ? 'is-active' : ''} onClick={() => switchMode('register')}>
            {t('auth.register')}
          </button>
        </div>

        {/* Register-only fields */}
        {mode === 'register' && (
          <>
            <label>
              {t('auth.fullName')}
              <input ref={firstRef} placeholder="Aziza Karimova" value={form.name}
                     onChange={e => set('name', e.target.value)} required autoComplete="name" />
            </label>
          </>
        )}

        <label>
          {t('auth.email')}
          <input
            ref={mode === 'login' ? firstRef : null}
            type="email"
            placeholder="aziza@example.com"
            value={form.email}
            onChange={e => set('email', e.target.value)}
            required
            autoComplete="email"
          />
        </label>

        {mode === 'register' && (
          <label>
            {t('auth.username')}
            <input
              placeholder="aziza_kimyo"
              value={form.username}
              onChange={e => set('username', e.target.value)}
              required
              autoComplete="username"
            />
          </label>
        )}

        <label>
          {t('auth.password')}
          <span className="auth-password">
            <input type={showPassword ? 'text' : 'password'} placeholder={mode === 'register' ? t('auth.minPassword') : '••••••'}
                   value={form.password} onChange={e => set('password', e.target.value)}
                   required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            <button type="button" onClick={() => setShowPassword(v => !v)}>
              {showPassword ? t('auth.hide') : t('auth.show')}
            </button>
          </span>
        </label>

        {error && <p className="auth-modal__error">{error}</p>}

        <button className="primary-button auth-modal__submit" type="submit" disabled={busy}>
          {busy ? t('common.loading') : mode === 'login' ? t('auth.login') : t('auth.createAccount')}
        </button>

        <p className="auth-modal__hint">
          {mode === 'login'
            ? <>{t('auth.noAccount')} <button type="button" onClick={() => switchMode('register')}>{t('auth.registerAction')}</button></>
            : <>{t('auth.haveAccount')} <button type="button" onClick={() => switchMode('login')}>{t('auth.loginAction')}</button></>}
        </p>
      </form>
    </div>
  );
}
