import { useEffect, useState } from 'react';
import HiddenFlame, { HUNT_TEXT } from '../components/HiddenFlame';
import FlameStage from '../components/FlameStage';
import Layout from '../components/Layout';
import Spectrum from '../components/Spectrum';
import { useLanguage } from '../context/LanguageContext';
import { FLAME_TEXT, METALS, metal, newRound } from '../utils/flameTest';
import '../daily-reaction.css';
import '../flask-lab.css';
import '../flame.css';

const BEST = 'alanga_best';
const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };
const saveBest = (value) => { try { localStorage.setItem(BEST, String(value)); } catch { /* private mode */ } };
let count = 0;
const sampleOf = (id) => { count += 1; return { key: count, id }; };

function Tool({ on, onClick, disabled, children }) {
  return <button aria-pressed={on} className="flame-tool" disabled={disabled} onClick={onClick} type="button"><i />{children}</button>;
}

function About({ id, lang, t }) {
  const item = metal(id);
  return (
    <>
      <p className="kun-answer flame-name">{item.symbol}<small>{item.name[lang]}</small></p>
      <p className="flame-colour"><i style={{ background: item.tint }} />{t.seen}: <b>{item.colour[lang]}</b></p>
      <Spectrum id={id} label={`${t.lines}: ${item.main.join(', ')} ${t.nm}`} lines />
      <p className="kun-why">{item.fact[lang]}</p>
    </>
  );
}

function Test({ lang, t, setStage, glass, setGlass, seen, onStudy, tabs }) {
  const [round, setRound] = useState(newRound);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [scope, setScope] = useState(false);
  const [log, setLog] = useState([]); // points for each sample
  const [best, setBest] = useState(readBest);
  const over = step >= round.length;
  const now = over ? null : round[step];
  const total = log.reduce((sum, points) => sum + points, 0);

  useEffect(() => { setStage(now ? sampleOf(now.id) : null); }, [now, setStage]);

  const answer = (id) => {
    setPicked(id);
    setLog([...log, id === now.id ? (scope ? 1 : 2) : 0]);
  };
  const next = () => {
    if (step + 1 === round.length && total > best) { setBest(total); saveBest(total); }
    setStep(step + 1); setPicked(null); setScope(false); setGlass(false);
  };
  const again = () => { setRound(newRound()); setStep(0); setLog([]); };

  return (
    <section className="kun-panel">
      <header className="kun-head"><h1>{t.title}</h1><span className="lab-count">{t.score}: <b>{total}</b></span></header>
      {tabs}
      <div aria-hidden="true" className="flame-steps">{round.map((item, index) => <i className={index === step ? 'is-now' : log[index] === undefined ? '' : log[index] ? 'is-right' : 'is-wrong'} key={item.id} />)}</div>
      {over ? (
        <div className="kun-result">
          <p className="kun-answer">{total} / {round.length * 2}</p>
          <p className="lab-hint">{t.best}: {best}</p>
          <ul className="flame-list">{round.map((item, index) => <li key={item.id}><i style={{ background: metal(item.id).tint }} /><b>{metal(item.id).symbol}</b><span>{metal(item.id).colour[lang]}</span><em>{log[index]}</em></li>)}</ul>
          <div className="kun-actions"><button className="is-main" onClick={again} type="button">{t.again}</button><button className="is-wide" onClick={onStudy} type="button">{t.study}</button></div>
        </div>
      ) : (
        <>
          {picked === null && <h2 className="kun-question">{seen ? t.which : t.wait}</h2>}
          {picked !== null && (
            <div className="kun-result">
              <p className={`kun-verdict ${picked === now.id ? 'is-right' : 'is-wrong'}`}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={picked === now.id ? 'm5 12.5 4.5 4.5L19 7.5' : 'm7 7 10 10M17 7 7 17'} /></svg>
                {picked === now.id ? t.right : t.wrong}{log.at(-1) > 0 && <span>+{log.at(-1)}</span>}
              </p>
              <About id={now.id} lang={lang} t={t} />
            </div>
          )}
          <div className="flame-tools">
            <Tool disabled={!seen} on={glass} onClick={() => setGlass(!glass)}>{t.glass}</Tool>
            {picked === null && <Tool disabled={!seen || scope} on={scope} onClick={() => setScope(true)}>{t.scope}</Tool>}
          </div>
          {picked === null ? (
            <>
              {scope && <Spectrum id={now.id} label={t.scope} />}
              <div className="lab-shelf is-names flame-options">
                {now.options.map((id) => (
                  <button disabled={!seen} key={id} onClick={() => answer(id)} type="button"><b>{metal(id).symbol}</b><span>{metal(id).name[lang]}</span>{scope && <Spectrum id={id} small />}</button>
                ))}
              </div>
              <p className="lab-hint">{step === 0 && !scope && !glass ? `${t.intro} ` : ''}{glass ? t.through : t.scopeNote}</p>
            </>
          ) : <div className="kun-actions"><button className="is-main" onClick={next} type="button">{step + 1 === round.length ? t.finish : t.next}</button></div>}
        </>
      )}
    </section>
  );
}

function Atlas({ lang, t, setStage, glass, setGlass, seen, tabs }) {
  const [id, setId] = useState('li');
  useEffect(() => { setStage(sampleOf(id)); }, [id, setStage]);
  return (
    <section className="kun-panel">
      <header className="kun-head"><h1>{t.title}</h1></header>
      {tabs}
      <div className="flame-metals">
        {METALS.map((item) => <button aria-label={item.name[lang]} aria-pressed={item.id === id} key={item.id} onClick={() => setId(item.id)} type="button">{item.symbol}<i style={{ background: item.tint }} /></button>)}
      </div>
      <div className="kun-result" key={id}><About id={id} lang={lang} t={t} /></div>
      <div className="flame-tools"><Tool disabled={!seen} on={glass} onClick={() => setGlass(!glass)}>{t.glass}</Tool></div>
      {glass && <p className="lab-hint">{t.through}</p>}
    </section>
  );
}

export default function FlamePage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = FLAME_TEXT[language] ? language : 'uz';
  const t = FLAME_TEXT[lang];
  const [mode, setMode] = useState('test');
  const [sample, setSample] = useState(null);
  const [glass, setGlass] = useState(false);
  const [seen, setSeen] = useState(null);
  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t.title]);
  const go = (next) => { setGlass(false); setMode(next); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const tabs = (
    <div className="lab-tabs is-three">{['test', 'hidden', 'atlas'].map((item) => <button aria-pressed={mode === item} key={item} onClick={() => mode !== item && go(item)} type="button">{item === 'hidden' ? HUNT_TEXT[lang].tab : t[item]}</button>)}</div>
  );
  const shared = { lang, t, tabs, glass, setGlass, setStage: setSample, seen: Boolean(sample) && seen === sample.key };
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab is-pinned flame">
        <FlameStage glass={glass} onReveal={() => setSeen(sample?.key)} sample={sample} />
        {mode === 'test' ? <Test {...shared} onStudy={() => go('atlas')} /> : mode === 'hidden' ? <HiddenFlame {...shared} sampleOf={sampleOf} /> : <Atlas {...shared} />}
      </main>
    </Layout>
  );
}
