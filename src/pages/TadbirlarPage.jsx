import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  WEEKDAYS, daysBetween, fullDay, fullRange, isInMonth, isOnDay, lastDay, localText, monthGrid, monthOf, monthTitle, shiftMonth,
  shortMonth, today,
} from '../utils/eventDates';

const BACKEND = import.meta.env.VITE_API_URL || 'http://localhost:3002';

const FILTERS = {
  all: () => true,
  olympiad: (event) => event.type === 'olympiad',
  conference: (event) => event.type === 'conference',
  exhibition: (event) => event.type === 'exhibition',
  uzbekistan: (event) => event.in_uzbekistan,
  online: (event) => event.online,
};

function DateBlock({ event, language }) {
  if (!event.start_date) return <div className="event-date"><strong>?</strong></div>;
  const start = Number(event.start_date.slice(8));
  const sameMonth = event.end_date && monthOf(event.end_date) === monthOf(event.start_date);
  return (
    <div aria-hidden="true" className="event-date">
      <span>{shortMonth(event.start_date, language)}</span>
      {!event.month_only && <strong>{sameMonth ? `${start}–${Number(event.end_date.slice(8))}` : start}</strong>}
      <small>{event.start_date.slice(0, 4)}</small>
    </div>
  );
}

function calendarLink(event, language) {
  // Android opens a calendar file only after a download, so it gets Google Calendar instead.
  if (/Android/i.test(navigator.userAgent)) {
    const end = new Date(`${event.end_date || event.start_date}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: localText(event.title, language),
      dates: `${event.start_date}/${end.toISOString().slice(0, 10)}`.replace(/-/g, ''),
      location: localText(event.location, language),
      details: [localText(event.description, language), event.url].filter(Boolean).join('\n'),
    });
    return `https://calendar.google.com/calendar/render?${params}`;
  }
  return `${BACKEND}/api/events/${event.id}/calendar.ics?lang=${language}`;
}

function EventCard({ event }) {
  const { language, t } = useLanguage();
  const now = today();
  let when = '';
  if (event.start_date && !event.month_only) {
    const days = daysBetween(now, event.start_date);
    if (lastDay(event) < now) when = t('events.past');
    else if (days <= 0) when = t('events.now');
    else if (days === 1) when = t('events.tomorrow');
    else when = t('events.inDays', { count: days });
  }
  const place = [localText(event.location, language), event.online && t('events.online')].filter(Boolean).join(' · ');
  const description = localText(event.description, language);
  const deadlineOpen = event.registration_deadline && event.registration_deadline >= now;

  return (
    <article className="event-card" data-type={event.type}>
      <DateBlock event={event} language={language} />
      <div className="event-body">
        <p className="event-when">
          <b>{event.start_date ? fullRange(event, language) : t('events.noDate')}</b>
          {event.month_only && <span>{t('events.dayUnknown')}</span>}
          {when && <span>{when}</span>}
        </p>
        <h3>{localText(event.title, language)}</h3>
        <p className="event-place"><span className="event-type">{t(`events.type_${event.type}`)}</span>{place}</p>
        {description && <p className="event-text">{description}</p>}
        {deadlineOpen && <p className="event-deadline">{t('events.registerUntil', { date: fullDay(event.registration_deadline, language) })}</p>}
        <div className="event-actions">
          {event.url && <a href={event.url} rel="noopener noreferrer" target="_blank">{t('events.site')} ↗</a>}
          {event.start_date && !event.month_only && lastDay(event) >= now && (
            <a href={calendarLink(event, language)} rel="noopener noreferrer" target="_blank">{t('events.addToCalendar')}</a>
          )}
        </div>
      </div>
    </article>
  );
}

function MonthCalendar({ events, month, onMonth, onDay, selectedDay }) {
  const { language, t } = useLanguage();
  const now = today();
  const loose = events.filter((event) => event.month_only && isInMonth(event, month));

  return (
    <section aria-label={t('events.calendar')} className="event-calendar">
      <div className="event-calendar-head">
        <button aria-label={t('events.previousMonth')} onClick={() => onMonth(shiftMonth(month, -1))} type="button">‹</button>
        <h2 aria-live="polite">{monthTitle(month, language)}</h2>
        <button aria-label={t('events.nextMonth')} onClick={() => onMonth(shiftMonth(month, 1))} type="button">›</button>
      </div>
      <div className="event-calendar-grid">
        {(WEEKDAYS[language] || WEEKDAYS.en).map((name) => <span className="event-weekday" key={name}>{name}</span>)}
        {monthGrid(month).map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const dayEvents = events.filter((event) => isOnDay(event, day));
          const number = Number(day.slice(8));
          const className = `event-day ${day === now ? 'is-today' : ''}`;
          if (!dayEvents.length) return <span className={className} key={day}>{number}</span>;
          return (
            <button
              aria-label={`${fullDay(day, language)}: ${dayEvents.map((event) => localText(event.title, language)).join(', ')}`}
              aria-pressed={selectedDay === day}
              className={className}
              data-type={dayEvents[0].type}
              key={day}
              onClick={() => onDay(day)}
              type="button"
            >
              {number}
            </button>
          );
        })}
      </div>
      {loose.length > 0 && (
        <div className="event-loose">
          <span>{t('events.thisMonth')}</span>
          {loose.map((event) => <p key={event.id}>{localText(event.title, language)}</p>)}
        </div>
      )}
    </section>
  );
}

export default function TadbirlarPage({ theme, onThemeToggle }) {
  const { user, authHeaders } = useAuth();
  const { language, t } = useLanguage();
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [filter, setFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [selectedDay, setSelectedDay] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(monthOf(today()));
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${BACKEND}/api/events`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data) => {
        if (!active) return;
        setEvents(data);
        setStatus('ready');
        // Open the calendar on the first month that has something in it.
        const next = data.find((event) => event.start_date && lastDay(event) >= today());
        if (next && next.start_date > today()) setCalendarMonth(monthOf(next.start_date));
      })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, []);

  const isStaff = Boolean(user?.is_admin || user?.is_moderator);
  useEffect(() => {
    if (!isStaff) { setCanManage(false); return undefined; }
    if (user.is_admin) { setCanManage(true); return undefined; }
    let active = true;
    fetch(`${BACKEND}/api/admin/permissions`, { headers: authHeaders() })
      .then((response) => (response.ok ? response.json() : []))
      .then((list) => { if (active) setCanManage(list.some((item) => item.key === 'events.manage' && item.moderator)); })
      .catch(() => {});
    return () => { active = false; };
  }, [isStaff, user?.id, user?.is_admin]); // eslint-disable-line react-hooks/exhaustive-deps

  const matching = useMemo(() => events.filter(FILTERS[filter]), [events, filter]);
  const upcoming = matching.filter((event) => lastDay(event) >= today());
  const hasPast = matching.length > upcoming.length;
  const listed = showPast ? matching : upcoming;
  const months = [...new Set(listed.filter((event) => event.start_date).map((event) => monthOf(event.start_date)))].sort();
  const activeMonth = months.includes(monthFilter) ? monthFilter : '';
  const shown = listed.filter((event) => {
    if (selectedDay) return isOnDay(event, selectedDay);
    return !activeMonth || isInMonth(event, activeMonth);
  });

  const groups = [];
  for (const event of shown) {
    const key = event.start_date ? monthOf(event.start_date) : '';
    if (groups[groups.length - 1]?.key !== key) groups.push({ key, events: [] });
    groups[groups.length - 1].events.push(event);
  }

  const chooseMonth = (month) => {
    setMonthFilter(month);
    setSelectedDay('');
    if (month) setCalendarMonth(month);
  };

  return (
    <Layout theme={theme} onThemeToggle={onThemeToggle}>
      <main className="events-shell">
        <header className="events-head">
          <div>
            <h1>{t('events.title')}</h1>
            <p>{t('events.intro')}</p>
          </div>
          {canManage && <Link className="events-manage" to="/admin?tab=events">{t('events.manage')}</Link>}
        </header>

        <div className="events-filters">
          {Object.keys(FILTERS).map((name) => (
            <button
              aria-pressed={filter === name}
              key={name}
              onClick={() => { setFilter(name); setSelectedDay(''); }}
              type="button"
            >
              {t(`events.filter_${name}`)}
            </button>
          ))}
        </div>

        <div className="events-layout">
          <MonthCalendar
            events={listed}
            month={calendarMonth}
            onDay={(day) => setSelectedDay((current) => (current === day ? '' : day))}
            onMonth={(month) => { setCalendarMonth(month); setSelectedDay(''); }}
            selectedDay={selectedDay}
          />

          <section className="events-list">
            <div className="events-list-bar">
              {selectedDay ? (
                <button className="events-clear" onClick={() => setSelectedDay('')} type="button">
                  {fullDay(selectedDay, language)} <span aria-hidden="true">×</span>
                  <span className="sr-only">{t('events.clearDay')}</span>
                </button>
              ) : (
                <select aria-label={t('events.month')} onChange={(event) => chooseMonth(event.target.value)} value={activeMonth}>
                  <option value="">{t('events.anyMonth')}</option>
                  {months.map((month) => <option key={month} value={month}>{monthTitle(month, language)}</option>)}
                </select>
              )}
              {hasPast && (
                <label>
                  <input checked={showPast} onChange={(event) => setShowPast(event.target.checked)} type="checkbox" />
                  {t('events.showPast')}
                </label>
              )}
            </div>

            {groups.map((group) => (
              <div className="events-group" key={group.key || 'undated'}>
                <h2>{group.key ? monthTitle(group.key, language) : t('events.noDate')}</h2>
                {group.events.map((event) => <EventCard event={event} key={event.id} />)}
              </div>
            ))}
            {!groups.length && (
              <p className="events-empty">
                {status === 'loading' ? t('common.loading') : status === 'error' ? t('events.error') : t('events.empty')}
              </p>
            )}
          </section>
        </div>
      </main>
    </Layout>
  );
}
