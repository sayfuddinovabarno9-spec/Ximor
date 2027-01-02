import { Fragment, useEffect, useState } from 'react';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { EFFECTS, SIGN, SOLUTIONS, SWATCH, mixAny, newSet } from '../utils/flaskLab';
import '../daily-reaction.css';
import '../flask-lab.css';

const TEXT = {
  uz: {
    title: 'Yorliqsiz kolbalar', intro: "Yorliqlar yo'qolgan. Kolbalarni faqat o'zaro aralashtirib, qaysi birida nima borligini toping.", given: 'Kolbalarda', mixes: 'Sinovlar', mixing: 'Kuzating…',
    table: 'Ikki kolbani aralashtirish uchun katakni bosing', assign: 'Qaysi kolbada nima?', flask: 'Kolba', choose: 'tanlang', check: 'Tekshirish', fixed: "{n} tadan {k} tasi to'g'ri. Xato tekshiruv bitta sinov hisoblanadi.",
    right: 'Hammasi topildi', shown: 'Javob', best: 'Eng yaxshi natija', again: 'Yangi kolbalar', show: "Javobni ko'rsatish", flasks: '{n} ta kolba', sign: "↓ cho'kma, ↑ gaz, – o'zgarish yo'q, belgisiz rang: eritmaning o'z rangi",
  },
  ru: {
    title: 'Без этикеток', intro: 'Этикетки потерялись. Смешивайте колбы только между собой и узнайте, где какое вещество.', given: 'В колбах', mixes: 'Пробы', mixing: 'Смотрите…',
    table: 'Нажмите на клетку, чтобы смешать две колбы', assign: 'Что в какой колбе?', flask: 'Колба', choose: 'выберите', check: 'Проверить', fixed: 'Верно {k} из {n}. Неудачная проверка считается за одну пробу.',
    right: 'Всё верно', shown: 'Ответ', best: 'Лучший результат', again: 'Новые колбы', show: 'Показать ответ', flasks: '{n} колбы', flasksMany: '{n} колб', sign: '↓ осадок, ↑ газ, – без изменений, цвет без знака: окраска раствора',
  },
  en: {
    title: 'Unlabelled flasks', intro: 'The labels are lost. Mix the flasks only with each other and work out which is which.', given: 'In the flasks', mixes: 'Tests', mixing: 'Watch…',
    table: 'Tap a square to mix two flasks', assign: 'What is in each flask?', flask: 'Flask', choose: 'choose', check: 'Check', fixed: '{k} of {n} correct. A failed check counts as one test.',
    right: 'All correct', shown: 'Answer', best: 'Best result', again: 'New flasks', show: 'Show the answer', flasks: '{n} flasks', sign: '↓ solid, ↑ gas, – no change, colour without a sign means a coloured solution',
  },
};
const BEST = 'yorliqsiz_best';
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch { return {}; } };
const saveBest = (value) => { try { localStorage.setItem(BEST, JSON.stringify(value)); } catch { /* private mode */ } };
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const flat = (formula) => formula.replace(/\d/g, (digit) => SUB[digit]); // <option> cannot hold <sub>
const keyOf = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const DARK = new Set(['brown', 'rust', 'black', 'red', 'iodine', 'rustgas', 'cui', 'blue', 'tealgas']);
const order = (ids) => SOLUTIONS.map((item) => item.id).filter((id) => ids.includes(id));
const colour = (id) => SOLUTIONS.find((item) => item.id === id).coloured;

export default function UnlabelledPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = TEXT[language] ? language : 'uz';
  const t = TEXT[lang];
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

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);

  const score = done.length + fails;
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const start = (next) => {
    setSize(next); setFlasks(newSet(next)); setDone([]); setNames({}); setFails(0); setLast(null); setPhase('play'); setWon(false); setRun(null); setOpen(null); toTop();
  };
  const result = (key) => { const [a, b] = key.split('-').map(Number); return mixAny(flasks[a], flasks[b]); };
  const tap = (a, b) => {
    if (phase === 'watch') return;
    const key = keyOf(a, b);
    if (phase === 'end' && !done.includes(key)) return;
    setOpen(key);
    if (!done.includes(key)) { setDone((current) => [...current, key]); setPhase('watch'); }
    setRun(newRun(result(key).effect)); // the flask stays in view, so the page does not move
  };
  const name = (index, id) => {
    setLast(null);
    setNames((current) => {
      const next = { ...current };
      Object.keys(next).forEach((key) => { if (next[key] === id) delete next[key]; }); // one substance, one flask
      if (id) next[index] = id; else delete next[index];
      return next;
    });
  };
  const ready = Object.keys(names).length === size;
  const check = () => {
    const right = flasks.filter((id, index) => names[index] === id).length;
    if (right < size) { setLast(right); setFails((value) => value + 1); return; }
    if (!best[size] || score < best[size]) { const next = { ...best, [size]: score }; setBest(next); saveBest(next); }
    setWon(true); setPhase('end'); toTop();
  };
  const shown = open && !(phase === 'watch' && done.at(-1) === open) ? open : null;
  const fill = (text, values) => text.replace(/\{(\w)\}/g, (_, key) => values[key]);

  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab is-pinned">
        <FlaskStage run={run} onReveal={() => setPhase((current) => (current === 'watch' ? 'play' : current))} />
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
            <p className="lab-given"><span>{t.given}:</span> {order(flasks).map((id, index) => <Fragment key={id}>{index > 0 && ', '}<b><Formula text={id} /></b></Fragment>)}</p>
          )}

          <div className="lab-grid" role="group" aria-label={t.table} style={{ '--n': size }}>
            <span />
            {flasks.map((id, index) => <b key={id}>{index + 1}</b>)}
            {flasks.map((rowId, row) => (
              <Fragment key={rowId}>
                <b>{row + 1}</b>
                {flasks.map((id, column) => {
                  if (row === column) return <i key={id} style={colour(id) ? { background: SWATCH[colour(id)] } : undefined} />;
                  const key = keyOf(row, column);
                  const known = done.includes(key) && !(phase === 'watch' && done.at(-1) === key);
                  const effect = known ? result(key).effect : null;
                  const label = `${t.flask} ${Math.min(row, column) + 1} + ${Math.max(row, column) + 1}${known ? `: ${EFFECTS[effect][lang]}` : ''}`;
                  return (
                    <button
                      aria-label={label} className={`${known ? 'is-known' : ''} ${open === key ? 'is-open' : ''}`} disabled={phase === 'watch' || (phase === 'end' && !known)} key={id} onClick={() => tap(row, column)}
                      style={known && effect !== 'clear' ? { background: SWATCH[effect], color: DARK.has(effect) ? '#fff' : '#1b2233' } : undefined} type="button"
                    >{known ? SIGN[effect] || (effect === 'clear' ? '–' : '') : ''}</button>
                  );
                })}
              </Fragment>
            ))}
          </div>
          <p aria-live="polite" className="lab-hint">
            {phase === 'watch' ? t.mixing : shown
              ? <><b>{shown.split('-').map((value) => Number(value) + 1).join(' + ')}</b>: {EFFECTS[result(shown).effect][lang]}</>
              : t.table}
          </p>
          {done.length > 0 && <p className="lab-hint">{t.sign}</p>}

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
              <h2 className="kun-question">{t.assign}</h2>
              <div className="lab-names">
                {flasks.map((id, index) => (
                  <label key={id}>
                    <span>{index + 1}</span>
                    <select aria-label={`${t.flask} ${index + 1}`} disabled={phase === 'watch'} onChange={(event) => name(index, event.target.value)} value={names[index] || ''}>
                      <option value="">{t.choose}</option>
                      {order(flasks).map((option) => <option key={option} value={option}>{flat(option)}</option>)}
                    </select>
                  </label>
                ))}
              </div>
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
