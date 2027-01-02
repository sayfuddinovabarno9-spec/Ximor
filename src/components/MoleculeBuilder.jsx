import { useEffect, useMemo, useState } from 'react';
import { MOLECULES, SHAPES } from '../utils/molecules';
import { Formula } from './FlaskStage';

const KEY = 'molekula_build';
const readBest = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };
// Outer electrons of the centre, and how many of them one bond to each neighbour uses.
const OUTER = { B: 3, C: 4, N: 5, P: 5, O: 6, S: 6, Cl: 7, Br: 7, Xe: 8 };
export const count = (item) => { const outer = OUTER[item.centre]; const used = item.ends.length * (item.order || 1); return { outer, used, lone: (outer - used) / 2 }; };
export const shapeFor = (bonds, lone) => MOLECULES.find((item) => item.ends.length === bonds && item.lone.length === lone);
const newGoals = () => {
  const list = MOLECULES.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
  return [...list.filter((item) => item.lone.length).slice(0, 5), list.find((item) => !item.lone.length)].sort((a, b) => a.ends.length + a.lone.length - b.ends.length - b.lone.length);
};
export const BUILD_TEXT = {
  uz: { tab: "Yig'ish", ask: "Molekulani yig'ing", ends: 'Markazga ulangan atomlar', lone: 'Markazdagi erkin juftlar', check: 'Tekshirish', hint: 'Markaz atomining tashqi elektronlarini sanang, bog\'larga ketganini ayiring, qolganini ikkiga bo\'ling.', right: "To'g'ri yig'ildi", wrong: 'Hali emas', less: 'kamroq', more: "ko'proq",
    atoms: "Formulada atomlar soni boshqacha.", sum: (c, n) => `${c}: ${n.outer} ta tashqi elektron, bog'larga ${n.used} ta ketadi, ${n.outer - n.used} ta qoladi. Bu ${n.lone} ta erkin juft.`, retry: "Yana urinib ko'ring", now: 'Hozirgi shakl' },
  ru: { tab: 'Сборка', ask: 'Соберите молекулу', ends: 'Атомов вокруг центра', lone: 'Неподелённых пар у центра', check: 'Проверить', hint: 'Сосчитайте внешние электроны центрального атома, вычтите ушедшие на связи и разделите остаток на два.', right: 'Собрано верно', wrong: 'Пока нет', less: 'меньше', more: 'больше',
    atoms: 'В формуле другое число атомов.', sum: (c, n) => `${c}: внешних электронов ${n.outer}, на связи уходит ${n.used}, остаётся ${n.outer - n.used}. Неподелённых пар: ${n.lone}.`, retry: 'Попробуйте ещё раз', now: 'Сейчас форма' },
  en: { tab: 'Build', ask: 'Build the molecule', ends: 'Atoms around the centre', lone: 'Lone pairs on the centre', check: 'Check', hint: 'Count the outer electrons of the central atom, take away those used in bonds and halve the rest.', right: 'Built correctly', wrong: 'Not yet', less: 'fewer', more: 'more',
    atoms: 'The formula has a different number of atoms.', sum: (c, n) => `${c}: ${n.outer} outer electrons, ${n.used} used in bonds, ${n.outer - n.used} left. Lone pairs: ${n.lone}.`, retry: 'Try again', now: 'Shape now' },
};
function Stepper({ label, value, down, up, onChange, b }) {
  return (
    <div className="stepper"><span>{label}</span>
      <div><button aria-label={`${label}: ${b.less}`} disabled={!down} onClick={() => onChange(value - 1)} type="button">−</button><b aria-live="polite">{value}</b><button aria-label={`${label}: ${b.more}`} disabled={!up} onClick={() => onChange(value + 1)} type="button">+</button></div>
    </div>
  );
}
export default function MoleculeBuilder({ lang, t, tabs, setModel }) {
  const b = BUILD_TEXT[lang];
  const [goals, setGoals] = useState(newGoals);
  const [step, setStep] = useState(0);
  const [bonds, setBonds] = useState(2);
  const [lone, setLone] = useState(0);
  const [state, setState] = useState('build'); // build → wrong → build … → right
  const [missed, setMissed] = useState(false);
  const [log, setLog] = useState([]);
  const [best, setBest] = useState(readBest);
  const over = step >= goals.length;
  const goal = goals[Math.min(step, goals.length - 1)];
  const shape = shapeFor(bonds, lone);
  const score = log.reduce((sum, points) => sum + points, 0);
  const model = useMemo(() => (state === 'right' || over ? goal : { ...shape, id: goal.id, centre: goal.centre, ends: Array(bonds).fill(goal.ends[0]), order: goal.order, length: goal.length || 1.62, angles: [] }), [state, over, goal, shape, bonds]);
  useEffect(() => { setModel(model); }, [model, setModel]);

  const change = (nextBonds, nextLone) => { setBonds(nextBonds); setLone(nextLone); setState('build'); };
  const check = () => {
    if (bonds === goal.ends.length && lone === goal.lone.length) { setState('right'); setLog([...log, missed ? 1 : 2]); } else { setState('wrong'); setMissed(true); }
  };
  const next = () => {
    if (step + 1 === goals.length && score > best) { setBest(score); try { localStorage.setItem(KEY, String(score)); } catch { /* private mode */ } }
    setStep(step + 1); setMissed(false); change(2, 0);
  };
  return (
    <section className="kun-panel">
      <header className="kun-head"><h1>{t.title}</h1><span className="lab-count">{t.score}: <b>{score}</b></span></header>
      {tabs}
      <div aria-hidden="true" className="flame-steps">{goals.map((item, i) => <i className={log[i] ? 'is-right' : i === step ? 'is-now' : ''} key={item.id} />)}</div>
      {over ? (
        <div className="kun-result">
          <p className="kun-answer">{score} / {goals.length * 2}</p>
          <p className="lab-hint">{t.best}: {best}</p>
          <ul className="flame-list">{goals.map((item, i) => <li key={item.id}><b><Formula text={item.id} /></b><span>{SHAPES[item.shape][lang]}</span><em>+{log[i]}</em></li>)}</ul>
          <div className="kun-actions"><button className="is-main" onClick={() => { setGoals(newGoals()); setStep(0); setLog([]); change(2, 0); }} type="button">{t.again}</button></div>
        </div>
      ) : (
        <>
          <div className="build-goal"><span>{b.ask}</span><strong><Formula text={goal.id} /></strong></div>
          {state !== 'right' && (
            <>
              <Stepper b={b} down={bonds > 2} label={b.ends} onChange={(value) => change(value, lone)} up={Boolean(shapeFor(bonds + 1, lone))} value={bonds} />
              <Stepper b={b} down={lone > 0 && Boolean(shapeFor(bonds, lone - 1))} label={b.lone} onChange={(value) => change(bonds, value)} up={Boolean(shapeFor(bonds, lone + 1))} value={lone} />
              <p className="kun-why">{b.now}: <b>{SHAPES[shape.shape][lang]}</b></p>
            </>
          )}
          {state === 'wrong' && (
            <div className="kun-result">
              <p className="kun-verdict is-wrong"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17" /></svg>{b.wrong}</p>
              <p className="kun-why">{bonds !== goal.ends.length ? b.atoms : b.sum(goal.centre, count(goal))}</p>
            </div>
          )}
          {state === 'right' && (
            <div className="kun-result">
              <p className="kun-verdict is-right"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{b.right}<span>+{log.at(-1)}</span></p>
              <p className="kun-answer molecule-name"><small>{SHAPES[goal.shape][lang]}, {goal.angles.map((angle) => (lang === 'en' ? angle[2].replace(',', '.') : angle[2])).join(', ')}</small></p>
              <p className="kun-why">{b.sum(goal.centre, count(goal))}</p>
            </div>
          )}
          <div className="kun-actions">
            {state === 'right' ? <button className="is-main" onClick={next} type="button">{step + 1 === goals.length ? t.finish : t.next}</button>
              : <button className="is-main" disabled={state === 'wrong'} onClick={check} type="button">{state === 'wrong' ? b.retry : b.check}</button>}
          </div>
          {state === 'build' && step === 0 && <p className="lab-hint">{b.hint}</p>}
        </>
      )}
    </section>
  );
}
