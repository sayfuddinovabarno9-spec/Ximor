import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import BrandMark from './BrandMark';
import { MIN_LENGTH, checkPassword, passwordScore } from '../utils/passwordStrength';

// Public identifier, not a secret. The server checks it against GOOGLE_CLIENT_ID on Railway.
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
  || '685151668465-fplafp1psl5p8op562im82rdql76dgoa.apps.googleusercontent.com';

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

export default function AuthModal({ onClose, onSuccess, resetToken = '' }) {
  const { login, register, loginWithGoogle, forgotPassword, resetPassword } = useAuth();
  const { t, language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const googleRef = useRef(null);
  const [mode, setMode]     = useState(resetToken ? 'reset' : 'login'); // login | register | forgot | reset
  const [sent, setSent]     = useState(false);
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
    if (isNewPassword && problem) { setError(t(`auth.err_${problem}`)); return; }
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else if (mode === 'forgot') {
        await forgotPassword(form.email, language);
        setSent(true);
        return;
      } else if (mode === 'reset') {
        await resetPassword(resetToken, form.password);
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

  const isNewPassword = mode === 'register' || mode === 'reset';
  const owner = mode === 'register' ? { username: form.username, email: form.email } : {};
  const problem = checkPassword(form.password, owner);
  const level = ['weak', 'medium', 'strong'][passwordScore(form.password, owner)];
  const strengthText = !form.password ? t('auth.strengthHint')
    : problem === 'short_password' ? t('auth.strengthShort', { count: MIN_LENGTH - form.password.length })
    : problem ? t('auth.err_weak_password')
    : t(`auth.strength_${level}`);

  const switchMode = (m) => { setMode(m); setError(''); setSent(false); };
  const isRecovery = mode === 'forgot' || mode === 'reset';
  const title = { login: t('auth.welcome'), register: t('auth.createAccount'), forgot: t('auth.forgotTitle'), reset: t('auth.resetTitle') }[mode];
  const action = { login: t('auth.login'), register: t('auth.createAccount'), forgot: t('auth.sendLink'), reset: t('auth.savePassword') }[mode];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="auth-modal" onClick={e => e.stopPropagation()} onSubmit={submit}>
        {/* Header */}
        <div className="auth-modal__head">
          <span className="auth-modal__logo"><BrandMark className="auth-brand-logo" variant="mark" alt="" /></span>
          <h2>{title}</h2>
          <p>{mode === 'forgot' ? t('auth.forgotText') : mode === 'reset' ? t('auth.resetText') : t('auth.subtitle')}</p>
          <button type="button" className="auth-modal__close" aria-label={t('common.close')} onClick={onClose}>×</button>
        </div>

        {GOOGLE_CLIENT_ID && (
          <div hidden={isRecovery}>
            <div className="auth-modal__google" ref={googleRef} />
            <div className="auth-modal__divider"><span>{t('auth.orEmail')}</span></div>
          </div>
        )}

        {/* Tabs */}
        {!isRecovery && <div className="auth-modal__tabs">
          <button type="button" className={mode === 'login' ? 'is-active' : ''} onClick={() => switchMode('login')}>
            {t('auth.login')}
          </button>
          <button type="button" className={mode === 'register' ? 'is-active' : ''} onClick={() => switchMode('register')}>
            {t('auth.register')}
          </button>
        </div>}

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

        {mode !== 'reset' && !sent && <label>
          {t('auth.email')}
          <input
            ref={mode === 'register' ? null : firstRef}
            type="email"
            placeholder="aziza@example.com"
            value={form.email}
            onChange={e => set('email', e.target.value)}
            required
            autoComplete="email"
          />
        </label>}

        {mode === 'register' && (
          <label>
            {t('auth.username')}
            <input
              placeholder="ism_kimyo"
              value={form.username}
              onChange={e => set('username', e.target.value)}
              required
              autoComplete="username"
            />
          </label>
        )}

        {mode !== 'forgot' && <label>
          {mode === 'reset' ? t('auth.newPassword') : t('auth.password')}
          <span className="auth-password">
            <input ref={mode === 'reset' ? firstRef : null} type={showPassword ? 'text' : 'password'} placeholder={mode === 'login' ? '••••••' : t('auth.minPassword')}
                   aria-describedby={isNewPassword ? 'password-strength' : undefined}
                   value={form.password} onChange={e => set('password', e.target.value)}
                   required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            <button type="button" onClick={() => setShowPassword(v => !v)}>
              {showPassword ? t('auth.hide') : t('auth.show')}
            </button>
          </span>
        </label>}

        {isNewPassword && (
          <div className="auth-strength" data-level={form.password ? level : 'empty'}>
            <span className="auth-strength__bar" aria-hidden="true"><i /><i /><i /></span>
            <span id="password-strength" aria-live="polite">{strengthText}</span>
          </div>
        )}

        {mode === 'login' && (
          <button type="button" className="auth-modal__forgot" onClick={() => switchMode('forgot')}>{t('auth.forgot')}</button>
        )}

        {sent && <p className="auth-modal__sent" role="status">{t('auth.linkSent', { email: form.email })}</p>}

        {error && <p className="auth-modal__error">{error}</p>}

        {!sent && <button className="primary-button auth-modal__submit" type="submit" disabled={busy}>
          {busy ? t('common.loading') : action}
        </button>}

        <p className="auth-modal__hint">
          {isRecovery
            ? <button type="button" onClick={() => switchMode(mode === 'reset' ? 'forgot' : 'login')}>{mode === 'reset' ? t('auth.newLink') : t('auth.backToLogin')}</button>
            : mode === 'login'
            ? <>{t('auth.noAccount')} <button type="button" onClick={() => switchMode('register')}>{t('auth.registerAction')}</button></>
            : <>{t('auth.haveAccount')} <button type="button" onClick={() => switchMode('login')}>{t('auth.loginAction')}</button></>}
        </p>
        {mode === 'register' && <a className="auth-modal__privacy" href="/privacy" target="_blank" rel="noreferrer">{t('nav.privacy')}</a>}
      </form>
    </div>
  );
}
