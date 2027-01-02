import { useEffect, useRef, useState } from 'react';
import { METALS, metal } from '../utils/flameTest';

const POOL = ['li', 'k', 'ca', 'sr', 'ba', 'cu', 'b'];
const BROAD = ['ba', 'cu', 'b']; // their bands overlap, so never two of them together
const KEY = 'alanga_hidden';
const readBest = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };
const shuffled = (list) => list.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
export const newHunt = () => {
  const single = shuffled(POOL).slice(0, 3).map((id) => [id]);
  const pairs = shuffled(POOL.flatMap((a, i) => POOL.slice(i + 1).map((b) => [a, b])).filter((pair) => pair.some((id) => !BROAD.includes(id)))).slice(0, 3);
  return [...single, ...pairs];
};
export const HUNT_TEXT = {
  uz: {
    tab: 'Yashirin', ask: (n) => (n > 1 ? 'Natriy ikkita elementni yashirgan. Qaysilarini?' : 'Natriy bitta elementni yashirgan. Qaysi birini?'), how: "Ko'zga faqat sariq rang ko'rinadi. Elementni bosing: uning chiziqlari namuna ostida chiqadi. Hammasi mos kelsa, u namunada bor.",
    sample: 'Namuna', check: 'Tekshirish', was: 'Namunada edi', exact: 'Hammasi topildi', part: 'Yarmi topildi', none: 'Topilmadi', pick: 'Solishtirish uchun element tanlang',
  },
  ru: {
    tab: 'Скрытые', ask: (n) => (n > 1 ? 'Натрий прячет два элемента. Какие?' : 'Натрий прячет один элемент. Какой?'), how: 'Глаз видит только жёлтый. Нажмите на элемент: его линии появятся под спектром пробы. Если все совпали, он есть в пробе.',
    sample: 'Проба', check: 'Проверить', was: 'В пробе были', exact: 'Всё найдено', part: 'Найдена половина', none: 'Не найдено', pick: 'Выберите элемент для сравнения',
  },
  en: {
    tab: 'Hidden', ask: (n) => (n > 1 ? 'Sodium hides two elements. Which ones?' : 'Sodium hides one element. Which one?'), how: 'The eye sees only yellow. Tap an element to put its lines under the sample. If all of them match, it is in the sample.',
    sample: 'Sample', check: 'Check', was: 'In the sample', exact: 'All found', part: 'Half found', none: 'Not found', pick: 'Choose an element to compare',
  },
};

// Two spectra one above the other with a measuring line that follows the finger.
function Bench({ mix, compare, h, t }) {
  const [x, setX] = useState(null);
  const box = useRef(null);
  const follow = (event) => { const area = box.current.getBoundingClientRect(); setX(Math.max(0, Math.min(1, (event.clientX - area.left) / area.width))); };
  return (
    <div className="bench" onPointerDown={follow} onPointerLeave={() => setX(null)} onPointerMove={follow} ref={box}>
      <p>{h.sample}</p>
      <div className="bench-mix">{mix.map((id) => <img alt="" key={id} src={`/alanga/spektr-${id}.png`} />)}</div>
      <div className="bench-one">{compare ? <img alt="" key={compare} src={`/alanga/spektr-${compare}.png`} /> : <span>{h.pick}</span>}</div>
      <p>{compare ? metal(compare).symbol : '\u00a0'}</p>
      {x !== null && <i style={{ left: `${x * 100}%` }}><b style={{ transform: `translateX(${-x * 100}%)` }}>{Math.round(390 + x * 390)} {t.nm}</b></i>}
    </div>
  );
}

export default function HiddenFlame({ lang, t, tabs, setStage, seen, sampleOf }) {
  const h = HUNT_TEXT[lang];
  const [round, setRound] = useState(newHunt);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState([]);
  const [compare, setCompare] = useState(null);
  const [log, setLog] = useState([]);
  const [best, setBest] = useState(readBest);
  const over = step >= round.length;
  const now = over ? null : round[step];
  const done = log.length > step;
  const total = log.reduce((sum, points) => sum + points, 0);
  useEffect(() => { setStage(now ? sampleOf('na') : null); }, [now, sampleOf, setStage]);

  const tap = (id) => {
    setCompare(id);
    if (done) return;
    setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id].slice(-now.length)));
  };
  const check = () => {
    const right = picked.filter((id) => now.includes(id)).length;
    setLog([...log, right === now.length ? 2 : right ? 1 : 0]);
  };
  const next = () => {
    if (step + 1 === round.length && total > best) { setBest(total); try { localStorage.setItem(KEY, String(total)); } catch { /* private mode */ } }
    setStep(step + 1); setPicked([]); setCompare(null);
  };
  const points = log[step];
  return (
    <section className="kun-panel">
      <header className="kun-head"><h1>{t.title}</h1><span className="lab-count">{t.score}: <b>{total}</b></span></header>
      {tabs}
      <div aria-hidden="true" className="flame-steps">{round.map((_, i) => <i className={log[i] === undefined ? (i === step ? 'is-now' : '') : log[i] ? 'is-right' : 'is-wrong'} key={i} />)}</div>
      {over ? (
        <div className="kun-result">
          <p className="kun-answer">{total} / {round.length * 2}</p>
          <p className="lab-hint">{t.best}: {best}</p>
          <ul className="flame-list">{round.map((list, i) => <li key={i}><b>Na + {list.map((id) => metal(id).symbol).join(' + ')}</b><em>{log[i]}</em></li>)}</ul>
          <div className="kun-actions"><button className="is-main" onClick={() => { setRound(newHunt()); setStep(0); setLog([]); }} type="button">{t.again}</button></div>
        </div>
      ) : (
        <>
          {!done && <h2 className="kun-question">{h.ask(now.length)}</h2>}
          {done && (
            <div className="kun-result">
              <p className={`kun-verdict ${points ? 'is-right' : 'is-wrong'}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={points ? 'm5 12.5 4.5 4.5L19 7.5' : 'm7 7 10 10M17 7 7 17'} /></svg>{points === 2 ? h.exact : points ? h.part : h.none}{points > 0 && <span>+{points}</span>}</p>
              <p className="kun-why">{h.was}: <b>Na, {now.map((id) => `${metal(id).symbol} (${metal(id).main.join(', ')} ${t.nm})`).join(', ')}</b></p>
            </div>
          )}
          <Bench compare={compare} h={h} mix={['na', ...now]} t={t} />
          <div className="flame-metals is-hunt">
            {METALS.filter((item) => POOL.includes(item.id)).map((item) => (
              <button aria-label={item.name[lang]} aria-pressed={done ? now.includes(item.id) : picked.includes(item.id)} disabled={!seen} key={item.id} onClick={() => tap(item.id)} type="button">{item.symbol}<small>{item.name[lang]}</small></button>
            ))}
          </div>
          <div className="kun-actions">
            {done ? <button className="is-main" onClick={next} type="button">{step + 1 === round.length ? t.finish : t.next}</button>
              : <button className="is-main" disabled={picked.length !== now.length} onClick={check} type="button">{h.check}</button>}
          </div>
          {step === 0 && !done && <p className="lab-hint">{h.how}</p>}
        </>
      )}
    </section>
  );
}
