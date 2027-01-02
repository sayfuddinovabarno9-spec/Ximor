import { useEffect, useState } from 'react';
import FlaskReview from '../components/FlaskReview';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import copyToClipboard from '../utils/copyToClipboard';
import { ALL, EFFECTS, HIDDEN, HIDDEN_ALL, LAB_TEXT, SOLUTIONS, SQUARE, SWATCH, dailyFlask, fits, mix, today } from '../utils/flaskLab';
import '../daily-reaction.css';
import '../flask-lab.css';

const BEST = 'kolba_best';
const LAST = 'kolba_last';
const DAILY = 'kolba_day'; // { day, tests, wrong, end, streak, lastWin }
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };
const pick = () => {
  const last = read(LAST);
  const list = HIDDEN_ALL.filter((id) => id !== last);
  return list[Math.floor(Math.random() * list.length)];
};
const readDaily = () => { try { return JSON.parse(read(DAILY)) || {}; } catch { return {}; } };
const byId = (id) => ALL.find((item) => item.id === id);

function Game({ day, lang, onMode, t }) {
  // Practice uses every substance; the flask of the day keeps its own twelve.
  const shelf = day ? SOLUTIONS : ALL;
  const suspects = day ? HIDDEN : HIDDEN_ALL;
  const [saved] = useState(() => {
    const old = day ? readDaily() : {};
    return old.day === day ? old : { streak: old.streak, lastWin: old.lastWin };
  });
  const [hidden, setHidden] = useState(() => (day ? dailyFlask(day) : pick()));
  const [tests, setTests] = useState(() => (saved.tests || []).map((id) => ({ added: id, ...mix(hidden, id) })));
  const [wrong, setWrong] = useState(() => (saved.wrong || []).map((id) => ({ id, matched: fits(tests, suspects).includes(id) })));
  const [phase, setPhase] = useState(saved.end ? 'end' : 'add'); // add → watch → add … guess → end
  const [won, setWon] = useState(saved.end === 'won');
  const [run, setRun] = useState(null);
  const [viewed, setViewed] = useState(() => tests.at(-1)?.added); // the test shown in the flask
  const [best, setBest] = useState(() => Number(read(BEST)) || 0);
  const [streak, setStreak] = useState(() => ({ days: saved.streak || 0, last: saved.lastWin || 0 }));
  const [note, setNote] = useState('');

  useEffect(() => { if (!day) write(LAST, hidden); }, [day, hidden]);
  useEffect(() => {
    if (!day) return;
    write(DAILY, JSON.stringify({
      day, tests: tests.map((test) => test.added), wrong: wrong.map((item) => item.id),
      end: phase === 'end' ? (won ? 'won' : 'shown') : undefined, streak: streak.days, lastWin: streak.last,
    }));
  }, [day, tests, wrong, phase, won, streak]);

  const score = tests.length + wrong.length;
  const seen = phase === 'watch' ? tests.slice(0, -1) : tests;
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const play = (effect) => { setRun(newRun(effect)); toTop(); };

  const add = (id) => {
    if (phase !== 'add' || tests.some((test) => test.added === id)) return;
    const result = mix(hidden, id);
    setTests((current) => [...current, { added: id, ...result }]);
    setPhase('watch'); setViewed(id);
    play(result.effect);
  };
  const guess = (id) => {
    if (id !== hidden) {
      setWrong((current) => [...current, { id, matched: fits(tests, suspects).includes(id) }]);
      return;
    }
    const total = score;
    if (!day && (!best || total < best)) { setBest(total); write(BEST, total); }
    if (day) setStreak((current) => ({ days: current.last === day - 1 ? current.days + 1 : 1, last: day }));
    setWon(true);
    setPhase('end');
    toTop();
  };
  const giveUp = () => { setWon(false); setPhase('end'); toTop(); };
  const restart = () => {
    setHidden(pick()); setViewed(undefined); setTests([]); setWrong([]); setRun(null); setWon(false); setPhase('add'); toTop();
  };

  const share = async () => {
    const line = [...tests.map((test) => SQUARE[test.effect]), ...wrong.map(() => '❌'), ...(won ? ['✅'] : [])].join('');
    const text = `${t.title} #${day}\n${won ? `${t.shareText}: ${score}` : t.shareLost}\n${line}`;
    const url = 'https://chemolymp.uz/kolba';
    try {
      if (navigator.share) { await navigator.share({ text: `${text}\n${url}` }); return; }
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
    if (await copyToClipboard(`${text}\n${url}`)) { setNote(t.copied); setTimeout(() => setNote(''), 2000); }
  };

  const notes = seen.length > 0 && (
    <div aria-live="polite" className="lab-notes">
      {seen.map((test) => (
        <button disabled={phase === 'watch'} key={test.added} onClick={() => { setViewed(test.added); play(test.effect); }} type="button">
          <i style={{ background: SWATCH[test.effect] }} />
          <b>+ <Formula text={test.added} /></b>
          <span>{EFFECTS[test.effect][lang]}</span>
          {phase === 'end' && <em>{test.equation ? <Formula text={test.equation} /> : t.none}</em>}
        </button>
      ))}
    </div>
  );
  const lastWrong = wrong.at(-1);

  return (
    <main className="kun lab">
        <FlaskStage lang={lang} pair={phase === 'end' && viewed ? [hidden, viewed] : null} run={run} onReveal={() => setPhase((current) => (current === 'watch' ? 'add' : current))} />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            <span className="lab-count">{t.tests}: <b>{score}</b></span>
          </header>
          <div className="lab-tabs">
            <button aria-pressed={Boolean(day)} disabled={phase === 'watch'} onClick={() => !day && onMode('daily')} type="button">{t.daily}{day ? ` #${day}` : ''}</button>
            <button aria-pressed={!day} disabled={phase === 'watch'} onClick={() => day && onMode('free')} type="button">{t.free}</button>
          </div>

          {phase === 'end' && (
            <div className="kun-result">
              {won && (
                <p className="kun-verdict is-right">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  {t.right}
                  {day ? streak.days > 1 && <span>{t.streak}: {streak.days}</span> : <span>{t.best}: {best}</span>}
                </p>
              )}
              <div className="lab-answer">
                <small>{t.was}</small>
                <strong><Formula text={hidden} /></strong>
                <span>{byId(hidden).name[lang]}</span>
              </div>
              {notes}
              {tests.length > 0 && <FlaskReview hidden={hidden} lang={lang} shelf={shelf.map((item) => item.id)} suspects={suspects} tests={tests} />}
              {day ? (
                <>
                  <div className="kun-actions">
                    <button className="is-main" onClick={share} type="button">{note || t.share}</button>
                    <button className="is-wide" onClick={() => onMode('free')} type="button">{t.train}</button>
                  </div>
                  <p className="lab-hint">{t.tomorrow}</p>
                </>
              ) : <div className="kun-actions"><button className="is-main" onClick={restart} type="button">{t.again}</button></div>}
            </div>
          )}

          {(phase === 'add' || phase === 'watch') && (
            <>
              {tests.length === 0 && <p className="lab-intro">{t.intro}</p>}
              {notes}
              <h2 className="kun-question">{phase === 'watch' ? t.watching : t.add}</h2>
              <div className="lab-shelf">
                {shelf.map((item) => {
                  const used = tests.some((test) => test.added === item.id);
                  const now = phase === 'watch' && tests.at(-1)?.added === item.id;
                  return (
                    <button
                      aria-label={`${item.id}, ${item.name[lang]}`} className={now ? 'is-now' : used ? 'is-used' : ''} disabled={phase === 'watch' || used}
                      key={item.id} onClick={() => add(item.id)} title={item.name[lang]} type="button"
                    ><Formula text={item.id} /></button>
                  );
                })}
              </div>
              {tests.length > 0 && (
                <div className="kun-actions">
                  <button className="is-main" disabled={phase === 'watch'} onClick={() => setPhase('guess')} type="button">{t.guess}</button>
                </div>
              )}
              <p className="lab-hint">{t.note}</p>
            </>
          )}

          {phase === 'guess' && (
            <>
              {notes}
              <h2 className="kun-question">{t.which}</h2>
              <div className="lab-shelf is-names">
                {suspects.map((id) => {
                  const out = wrong.some((item) => item.id === id);
                  return (
                    <button className={out ? 'is-out' : ''} disabled={out} key={id} onClick={() => guess(id)} type="button">
                      <b><Formula text={id} /></b><span>{byId(id).name[lang]}</span>
                    </button>
                  );
                })}
              </div>
              <p aria-live="polite" className={`lab-hint ${lastWrong ? 'is-wrong' : ''}`}>
                {lastWrong ? <><Formula text={lastWrong.id} />: {lastWrong.matched ? t.unsure : t.missed}</> : t.penalty}
              </p>
              <div className="kun-actions">
                <button onClick={() => setPhase('add')} type="button">{t.back}</button>
                <button onClick={giveUp} type="button">{t.show}</button>
              </div>
            </>
          )}
        </section>
      </main>
  );
}

export default function FlaskLabPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = LAB_TEXT[language] ? language : 'uz';
  const t = LAB_TEXT[lang];
  const [day, setDay] = useState(today);
  const [mode, setMode] = useState('daily');
  const change = (next) => { setDay(today()); setMode(next); window.scrollTo({ top: 0 }); };

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <Game day={mode === 'daily' ? day : 0} key={mode === 'daily' ? day : 'free'} lang={lang} onMode={change} t={t} />
    </Layout>
  );
}
