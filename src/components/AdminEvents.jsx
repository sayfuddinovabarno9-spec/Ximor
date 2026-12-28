import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fullRange, localText } from '../utils/eventDates';

const BACKEND = import.meta.env.VITE_API_URL || 'http://localhost:3002';
const TYPES = ['olympiad', 'conference', 'exhibition', 'other'];
const EMPTY = {
  type: 'olympiad', title: {}, description: {}, location: {}, start_date: '', end_date: '', precision: 'day',
  registration_deadline: '', online: false, in_uzbekistan: true, url: '',
};

function toForm(event) {
  return {
    ...EMPTY,
    ...event,
    start_date: event.start_date || '',
    end_date: event.end_date || '',
    registration_deadline: event.registration_deadline || '',
    precision: !event.start_date ? 'none' : event.month_only ? 'month' : 'day',
  };
}

function toBody({ precision, ...form }) {
  return {
    ...form,
    month_only: precision === 'month',
    start_date: precision === 'none' ? '' : precision === 'month' && form.start_date ? `${form.start_date.slice(0, 7)}-01` : form.start_date,
    end_date: precision === 'day' ? form.end_date : '',
  };
}

export default function AdminEvents({ onToast }) {
  const { authHeaders } = useAuth();
  const { language, t } = useLanguage();
  const [events, setEvents] = useState(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = () => fetch(`${BACKEND}/api/events`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then(setEvents)
    .catch(() => setError(t('events.error')));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (path, method, body) => {
    const response = await fetch(`${BACKEND}/api/admin/events${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: body && JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || t('question.genericError'));
  };

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const setText = (key, lang, value) => setForm((current) => ({ ...current, [key]: { ...current[key], [lang]: value } }));
  const open = (value) => { setForm(value); setError(''); };

  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await send(form.id ? `/${form.id}` : '', form.id ? 'PUT' : 'POST', toBody(form));
      await load();
      setForm(null);
      onToast(t('events.saved'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(t('events.confirmDelete', { title: localText(item.title, language) }))) return;
    try {
      await send(`/${item.id}`, 'DELETE');
      await load();
      onToast(t('events.deleted'));
    } catch (err) {
      setError(err.message);
    }
  };

  if (form) {
    return (
      <form className="adm-panel event-form" onSubmit={save}>
        <div className="adm-panel-toolbar"><h3>{form.id ? t('events.edit') : t('events.add')}</h3></div>

        <label className="event-form-wide">
          {t('events.name')}
          <input maxLength={160} onChange={(e) => setText('title', 'uz', e.target.value)} required value={form.title.uz || ''} />
        </label>
        <label>
          {t('events.kind')}
          <select onChange={(e) => set('type', e.target.value)} value={form.type}>
            {TYPES.map((type) => <option key={type} value={type}>{t(`events.type_${type}`)}</option>)}
          </select>
        </label>
        <label>
          {t('events.dateKnown')}
          <select onChange={(e) => set('precision', e.target.value)} value={form.precision}>
            <option value="day">{t('events.precision_day')}</option>
            <option value="month">{t('events.precision_month')}</option>
            <option value="none">{t('events.precision_none')}</option>
          </select>
        </label>
        {form.precision === 'day' && (
          <>
            <label>
              {t('events.start')}
              <input onChange={(e) => set('start_date', e.target.value)} required type="date" value={form.start_date} />
            </label>
            <label>
              {t('events.end')}
              <input min={form.start_date || undefined} onChange={(e) => set('end_date', e.target.value)} type="date" value={form.end_date} />
            </label>
          </>
        )}
        {form.precision === 'month' && (
          <label>
            {t('events.anyDayOfMonth')}
            <input onChange={(e) => set('start_date', e.target.value)} required type="date" value={form.start_date} />
          </label>
        )}
        <label>
          {t('events.place')}
          <input maxLength={120} onChange={(e) => setText('location', 'uz', e.target.value)} placeholder="Toshkent" value={form.location.uz || ''} />
        </label>
        <label>
          {t('events.deadline')}
          <input onChange={(e) => set('registration_deadline', e.target.value)} type="date" value={form.registration_deadline} />
        </label>
        <label className="event-form-wide">
          {t('events.site')}
          <input inputMode="url" maxLength={500} onChange={(e) => set('url', e.target.value)} placeholder="https://" value={form.url} />
        </label>
        <label className="event-form-wide">
          {t('events.about')}
          <textarea maxLength={600} onChange={(e) => setText('description', 'uz', e.target.value)} rows={3} value={form.description.uz || ''} />
        </label>
        <div className="event-form-checks event-form-wide">
          <label><input checked={form.in_uzbekistan} onChange={(e) => set('in_uzbekistan', e.target.checked)} type="checkbox" />{t('events.filter_uzbekistan')}</label>
          <label><input checked={form.online} onChange={(e) => set('online', e.target.checked)} type="checkbox" />{t('events.online')}</label>
        </div>

        <details className="event-form-wide">
          <summary>{t('events.translations')}</summary>
          {[['ru', 'Русский'], ['en', 'English']].map(([lang, name]) => (
            <fieldset key={lang}>
              <legend>{name}</legend>
              <label>{t('events.name')}<input maxLength={160} onChange={(e) => setText('title', lang, e.target.value)} value={form.title[lang] || ''} /></label>
              <label>{t('events.place')}<input maxLength={120} onChange={(e) => setText('location', lang, e.target.value)} value={form.location[lang] || ''} /></label>
              <label>{t('events.about')}<textarea maxLength={600} onChange={(e) => setText('description', lang, e.target.value)} rows={2} value={form.description[lang] || ''} /></label>
            </fieldset>
          ))}
        </details>

        {error && <p className="event-form-error event-form-wide" role="alert">{error}</p>}
        <div className="event-form-actions event-form-wide">
          <button className="soft-button" onClick={() => open(null)} type="button">{t('composer.cancel')}</button>
          <button className="primary-button" disabled={busy} type="submit">{t('events.save')}</button>
        </div>
      </form>
    );
  }

  return (
    <div className="adm-panel">
      <div className="adm-panel-toolbar">
        <h3>{t('events.title')}</h3>
        <button className="primary-button" onClick={() => open(EMPTY)} type="button">{t('events.add')}</button>
      </div>
      {error && <p className="event-form-error" role="alert">{error}</p>}
      {!events ? !error && <div className="adm-loading">{t('common.loading')}</div> : (
        <ul className="event-admin-list">
          {events.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{localText(item.title, language)}</strong>
                <span>{[item.start_date ? fullRange(item, language) : t('events.noDate'), localText(item.location, language)].filter(Boolean).join(' · ')}</span>
              </div>
              <button className="soft-button" onClick={() => open(toForm(item))} type="button">{t('events.editShort')}</button>
              <button className="soft-button soft-button--danger" onClick={() => remove(item)} type="button">{t('question.delete')}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
