import { Fragment, useEffect, useState } from 'react';
import { BOARD_TEXT, MixGrid, NameFields, fill, inOrder, pairKey, withName } from '../components/FlaskBoard';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { SOLUTIONS, mixAny, newSet } from '../utils/flaskLab';
import '../daily-reaction.css';
import '../flask-lab.css';

const TEXT = {
  uz: {
    title: 'Yorliqsiz kolbalar', intro: "Yorliqlar yo'qolgan. Kolbalarni faqat o'zaro aralashtirib, qaysi birida nima borligini toping.", mixes: 'Sinovlar',
    right: 'Hammasi topildi', shown: 'Javob', best: 'Eng yaxshi natija', again: 'Yangi kolbalar', show: "Javobni ko'rsatish", flasks: '{n} ta kolba',
  },
  ru: {
    title: 'Без этикеток', intro: 'Этикетки потерялись. Смешивайте колбы только между собой и узнайте, где какое вещество.', mixes: 'Пробы',
    right: 'Всё верно', shown: 'Ответ', best: 'Лучший результат', again: 'Новые колбы', show: 'Показать ответ', flasks: '{n} колбы', flasksMany: '{n} колб',
  },
  en: {
    title: 'Unlabelled flasks', intro: 'The labels are lost. Mix the flasks only with each other and work out which is which.', mixes: 'Tests',
    right: 'All correct', shown: 'Answer', best: 'Best result', again: 'New flasks', show: 'Show the answer', flasks: '{n} flasks',
  },
};
const BEST = 'yorliqsiz_best';
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch { return {}; } };
const saveBest = (value) => { try { localStorage.setItem(BEST, JSON.stringify(value)); } catch { /* private mode */ } };
const colour = (id) => SOLUTIONS.find((item) => item.id === id).coloured;

export default function UnlabelledPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = TEXT[language] ? language : 'uz';
  const t = { ...BOARD_TEXT[lang], ...TEXT[lang] };
  const [size, setSize] = useState(4);
  const [flasks, setFlasks] = useState(() => newSet(4));
  const [done, setDone] = useState([]); // keys of mixed pairs, in order
  const [names, setNames] = useState({});
  const [fails, setFails] = useState(0);
  const [last, setLast] = useState(null); // how many were right in the last check
  const [phase, setPhase] = useState('play'); // play → watch → play … end
  const [won, setWon] = useState(false);
  const [run, setRun] = useState(null);
  const [open, setOpen] = useState(null);
  const [best, setBest] = useState(readBest);

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t.title]);

  const score = done.length + fails;
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const start = (next) => {
    setSize(next); setFlasks(newSet(next)); setDone([]); setNames({}); setFails(0); setLast(null); setPhase('play'); setWon(false); setRun(null); setOpen(null); toTop();
  };
  const result = (key) => { const [a, b] = key.split('-').map(Number); return mixAny(flasks[a], flasks[b]); };
  const tap = (a, b) => {
    if (phase === 'watch') return;
    const key = pairKey(a, b);
    if (phase === 'end' && !done.includes(key)) return;
    setOpen(key);
    if (!done.includes(key)) { setDone((current) => [...current, key]); setPhase('watch'); }
    setRun(newRun(result(key).effect)); // the flask stays in view, so the page does not move
  };
  const name = (index, id) => { setLast(null); setNames((current) => withName(current, index, id)); };
  const ready = Object.keys(names).length === size;
  const check = () => {
    const right = flasks.filter((id, index) => names[index] === id).length;
    if (right < size) { setLast(right); setFails((value) => value + 1); return; }
    if (!best[size] || score < best[size]) { const next = { ...best, [size]: score }; setBest(next); saveBest(next); }
    setWon(true); setPhase('end'); toTop();
  };
  const seen = Object.fromEntries(done.filter((key) => !(phase === 'watch' && done.at(-1) === key)).map((key) => [key, result(key).effect]));

  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab is-pinned">
        <FlaskStage lang={lang} pair={phase === 'end' && open ? open.split('-').map((index) => flasks[index]) : null} run={run} onReveal={() => setPhase((current) => (current === 'watch' ? 'play' : current))} />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            <span className="lab-count">{t.mixes}: <b>{score}</b></span>
          </header>
          {phase === 'end' ? (
            <p className={`kun-verdict ${won ? 'is-right' : ''}`}>
              {won && <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}
              {won ? t.right : t.shown}
              {best[size] && <span>{t.best}: {best[size]}</span>}
            </p>
          ) : (
            <div className="lab-tabs is-three">
              {[4, 5, 6].map((count) => (
                <button aria-pressed={count === size} disabled={phase === 'watch'} key={count} onClick={() => count !== size && start(count)} type="button">
                  {fill((count > 4 && t.flasksMany) || t.flasks, { n: count })}
                </button>
              ))}
            </div>
          )}
          {done.length === 0 && phase !== 'end' && <p className="lab-intro">{t.intro}</p>}
          {phase !== 'end' && (
            <p className="lab-given"><span>{t.given}:</span> {inOrder(flasks).map((id, index) => <Fragment key={id}>{index > 0 && ', '}<b><Formula text={id} /></b></Fragment>)}</p>
          )}

          <MixGrid colours={flasks.map(colour)} frozen={phase === 'end'} lang={lang} locked={phase === 'watch'} onTap={tap} open={open} results={seen} />

          {phase === 'end' ? (
            <div className="kun-result">
              <div className="lab-key">
                {flasks.map((id, index) => <p key={id}><span>{index + 1}</span><b><Formula text={id} /></b>{SOLUTIONS.find((item) => item.id === id).name[lang]}</p>)}
              </div>
              {done.map((key) => result(key).equation).filter(Boolean).map((equation) => <p className="kun-equation" key={equation}><Formula text={equation} /></p>)}
              <div className="kun-actions"><button className="is-main" onClick={() => start(size)} type="button">{t.again}</button></div>
            </div>
          ) : (
            <>
              <NameFields disabled={phase === 'watch'} given={inOrder(flasks)} lang={lang} names={names} onName={name} size={size} />
              {last !== null && <p aria-live="polite" className="lab-hint is-wrong">{fill(t.fixed, { k: last, n: size })}</p>}
              <div className="kun-actions">
                <button className="is-main" disabled={!ready || phase === 'watch' || last !== null} onClick={check} type="button">{t.check}</button>
                <button className="is-wide" disabled={phase === 'watch' || done.length === 0} onClick={() => { setPhase('end'); toTop(); }} type="button">{t.show}</button>
              </div>
            </>
          )}
        </section>
      </main>
    </Layout>
  );
}
