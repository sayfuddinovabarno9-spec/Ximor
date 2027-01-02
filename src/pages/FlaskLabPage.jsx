import { useEffect, useState } from 'react';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { EFFECTS, HIDDEN, LAB_TEXT, SOLUTIONS, SWATCH, fits, mix } from '../utils/flaskLab';
import '../daily-reaction.css';
import '../flask-lab.css';

const BEST = 'kolba_best';
const LAST = 'kolba_last';
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };
const pick = () => {
  const last = read(LAST);
  const list = HIDDEN.filter((id) => id !== last);
  return list[Math.floor(Math.random() * list.length)];
};
const byId = (id) => SOLUTIONS.find((item) => item.id === id);

export default function FlaskLabPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = LAB_TEXT[language] ? language : 'uz';
  const t = LAB_TEXT[lang];
  const [hidden, setHidden] = useState(pick);
  const [tests, setTests] = useState([]);
  const [wrong, setWrong] = useState([]); // { id, matched }
  const [phase, setPhase] = useState('add'); // add → watch → add … guess → end
  const [won, setWon] = useState(false);
  const [run, setRun] = useState(null);
  const [best, setBest] = useState(() => Number(read(BEST)) || 0);

  useEffect(() => { write(LAST, hidden); }, [hidden]);
  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);

  const score = tests.length + wrong.length;
  const seen = phase === 'watch' ? tests.slice(0, -1) : tests;
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const play = (effect) => { setRun(newRun(effect)); toTop(); };

  const add = (id) => {
    if (phase !== 'add' || tests.some((test) => test.added === id)) return;
    const result = mix(hidden, id);
    setTests((current) => [...current, { added: id, ...result }]);
    setPhase('watch');
    play(result.effect);
  };
  const guess = (id) => {
    if (id !== hidden) {
      setWrong((current) => [...current, { id, matched: fits(tests).includes(id) }]);
      return;
    }
    const total = score;
    if (!best || total < best) { setBest(total); write(BEST, total); }
    setWon(true);
    setPhase('end');
    toTop();
  };
  const giveUp = () => { setWon(false); setPhase('end'); toTop(); };
  const restart = () => {
    setHidden(pick()); setTests([]); setWrong([]); setRun(null); setWon(false); setPhase('add'); toTop();
  };

  const notes = seen.length > 0 && (
    <div aria-live="polite" className="lab-notes">
      {seen.map((test) => (
        <button disabled={phase === 'watch'} key={test.added} onClick={() => play(test.effect)} type="button">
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
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab">
        <FlaskStage run={run} onReveal={() => setPhase((current) => (current === 'watch' ? 'add' : current))} />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            <span className="lab-count">{t.tests}: <b>{score}</b></span>
          </header>

          {phase === 'end' && (
            <div className="kun-result">
              {won && (
                <p className="kun-verdict is-right">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  {t.right}
                  <span>{t.best}: {best}</span>
                </p>
              )}
              <div className="lab-answer">
                <small>{t.was}</small>
                <strong><Formula text={hidden} /></strong>
                <span>{byId(hidden).name[lang]}</span>
              </div>
              {notes}
              <div className="kun-actions"><button className="is-main" onClick={restart} type="button">{t.again}</button></div>
            </div>
          )}

          {(phase === 'add' || phase === 'watch') && (
            <>
              {tests.length === 0 && <p className="lab-intro">{t.intro}</p>}
              {notes}
              <h2 className="kun-question">{phase === 'watch' ? t.watching : t.add}</h2>
              <div className="lab-shelf">
                {SOLUTIONS.map((item) => {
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
                {HIDDEN.map((id) => {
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
    </Layout>
  );
}
