import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useJournals } from '../hooks/useJournals';

const LOCALES = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };

function paperAge(iso, language, t) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, (Date.now() - date) / 1000);
  if (seconds < 3600) return t('time.minutesAgo', { count: Math.floor(seconds / 60) });
  if (seconds < 86400) return t('time.hoursAgo', { count: Math.floor(seconds / 3600) });
  if (seconds < 86400 * 30) return t('time.daysAgo', { count: Math.floor(seconds / 86400) });
  return date.toLocaleDateString(LOCALES[language] || LOCALES.en, { day: 'numeric', month: 'short', year: 'numeric' });
}

// limit: the small version for a side column. Without it, the full list with authors.
export default function JournalFeed({ limit }) {
  const { language, t } = useLanguage();
  const { status, journals, articles } = useJournals();
  const [selected, setSelected] = useState('all');
  const [openOnly, setOpenOnly] = useState(false);

  const compact = Boolean(limit);
  const journal = journals.find((item) => item.id === selected);
  const names = Object.fromEntries(journals.map((item) => [item.id, item.short]));
  const matching = articles.filter((item) => (selected === 'all' || item.journal === selected) && (!openOnly || item.open));

  // In the small mixed list, one journal shouldn't take every row.
  const perJournal = {};
  const shown = compact
    ? matching.filter((item) => {
      if (selected !== 'all') return true;
      perJournal[item.journal] = (perJournal[item.journal] || 0) + 1;
      return perJournal[item.journal] <= 2;
    }).slice(0, limit)
    : matching;

  return (
    <div className={`journal-feed ${compact ? 'journal-feed--compact' : ''}`}>
      <div className="journal-feed-bar">
        <select aria-label={t('news.chooseJournal')} onChange={(event) => setSelected(event.target.value)} value={selected}>
          <option value="all">{t('news.allJournals')}</option>
          {journals.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {!compact && (
          <label className="journal-feed-open">
            <input checked={openOnly} onChange={(event) => setOpenOnly(event.target.checked)} type="checkbox" />
            {t('news.openOnly')}
          </label>
        )}
        {journal && (
          <a className="journal-feed-site" href={journal.url} rel="noopener noreferrer" target="_blank">{t('news.journalSite')} ↗</a>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="journal-feed-empty">
          {status === 'loading' ? t('news.collecting') : status === 'error' ? t('news.error') : t('news.noPapers')}
        </p>
      ) : (
        <ul className="journal-feed-list">
          {shown.map((item) => (
            <li key={item.id}>
              <a href={item.url} rel="noopener noreferrer" target="_blank">
                <span className="journal-feed-title">{item.title}</span>
                {!compact && <span className="journal-feed-authors">{item.authors}</span>}
                <span className="journal-feed-meta">
                  <b>{names[item.journal]}</b>
                  <time dateTime={item.date}>{paperAge(item.date, language, t)}</time>
                  {!compact && item.early && <span>ASAP</span>}
                  {item.open && <span className="journal-feed-oa">{t('news.open')}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
