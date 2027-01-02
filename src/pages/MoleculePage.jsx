import { useEffect, useState } from 'react';
import { Formula } from '../components/FlaskStage';
import Layout from '../components/Layout';
import MoleculeBuilder, { BUILD_TEXT } from '../components/MoleculeBuilder';
import MoleculeStage from '../components/MoleculeStage';
import { useLanguage } from '../context/LanguageContext';
import { MOLECULES, MOLECULE_TEXT, SHAPES, newQuiz } from '../utils/molecules';
import '../daily-reaction.css';
import '../flask-lab.css';
import '../flame.css';
import '../molecule.css';

const BEST = 'molekula_best';
const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };
const saveBest = (value) => { try { localStorage.setItem(BEST, String(value)); } catch { /* private mode */ } };

function About({ item, lang, t }) {
  const angles = item.angles.map((angle) => (lang === 'en' ? angle[2].replace(',', '.') : angle[2])).join(', ');
  return (
    <>
      <p className="kun-answer molecule-name"><span><Formula text={item.id} /></span><small>{SHAPES[item.shape][lang]}</small></p>
      <dl className="molecule-facts">
        <div><dt>{t.angle}</dt><dd>{angles}</dd></div>
        <div><dt>{t.pairs}</dt><dd>{item.ends.length} / {item.lone.length}</dd></div>
      </dl>
      <p className="kun-why">{item.lone.length ? t.someLone : t.noneLone}</p>
    </>
  );
}

export default function MoleculePage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = MOLECULE_TEXT[language] ? language : 'uz';
  const t = MOLECULE_TEXT[lang];
  const [mode, setMode] = useState('quiz');
  const [quiz, setQuiz] = useState(newQuiz);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [log, setLog] = useState([]);
  const [best, setBest] = useState(readBest);
  const [model, setModel] = useState(MOLECULES[5]);
  const [lone, setLone] = useState(true);
  const [built, setBuilt] = useState(null);
  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t.title]);

  const over = step >= quiz.length;
  const now = quiz[Math.min(step, quiz.length - 1)];
  const score = log.filter(Boolean).length;
  const item = mode === 'quiz' ? now.item : mode === 'build' ? built : model;
  const real = mode !== 'quiz' || picked !== null || over;
  const answer = (shape) => { setPicked(shape); setLog([...log, shape === now.item.shape]); };
  const next = () => {
    if (step + 1 === quiz.length && score > best) { setBest(score); saveBest(score); }
    setStep(step + 1); setPicked(null);
  };
  const again = () => { setQuiz(newQuiz()); setStep(0); setLog([]); setPicked(null); };
  const loneSwitch = item?.lone.length > 0 && <button aria-pressed={lone} className="flame-tool molecule-tool" onClick={() => setLone(!lone)} type="button"><i />{t.lone}</button>;

  const tabs = <div className="lab-tabs is-three">{['quiz', 'build', 'atlas'].map((name) => <button aria-pressed={mode === name} key={name} onClick={() => setMode(name)} type="button">{name === 'build' ? BUILD_TEXT[lang].tab : t[name]}</button>)}</div>;

  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab is-pinned molecule">
        <MoleculeStage failText={t.fail} hint={t.turn} item={item} lone={lone || mode === 'build'} morph={mode === 'build'} real={real} />
        {mode === 'build' ? <MoleculeBuilder lang={lang} setModel={setBuilt} t={t} tabs={tabs} /> : <section className="kun-panel">
          <header className="kun-head"><h1>{t.title}</h1>{mode === 'quiz' && <span className="lab-count">{t.score}: <b>{score}</b></span>}</header>
          {tabs}
          {mode === 'atlas' ? (
            <>
              <div className="lab-shelf">{MOLECULES.map((entry) => <button aria-pressed={entry === model} className={entry === model ? 'is-now' : ''} key={entry.id} onClick={() => setModel(entry)} type="button"><Formula text={entry.id} /></button>)}</div>
              <div className="kun-result" key={model.id}><About item={model} lang={lang} t={t} /></div>
              {loneSwitch}
            </>
          ) : (
            <>
              <div aria-hidden="true" className="flame-steps">{quiz.map((entry, index) => <i className={index === step ? 'is-now' : log[index] === undefined ? '' : log[index] ? 'is-right' : 'is-wrong'} key={entry.item.id} />)}</div>
              {over ? (
                <div className="kun-result">
                  <p className="kun-answer">{score} / {quiz.length}</p>
                  <p className="lab-hint">{t.best}: {best}</p>
                  <ul className="flame-list">{quiz.map((entry, index) => <li key={entry.item.id}><b><Formula text={entry.item.id} /></b><span>{SHAPES[entry.item.shape][lang]}</span><em>{log[index] ? '+1' : '0'}</em></li>)}</ul>
                  <div className="kun-actions"><button className="is-main" onClick={again} type="button">{t.again}</button><button className="is-wide" onClick={() => setMode('atlas')} type="button">{t.study}</button></div>
                </div>
              ) : picked === null ? (
                <>
                  <p className="kun-answer molecule-name"><span><Formula text={now.item.id} /></span></p>
                  <h2 className="kun-question">{t.which}</h2>
                  <div className="kun-options">{now.options.map((shape) => <button key={shape} onClick={() => answer(shape)} type="button">{SHAPES[shape][lang]}</button>)}</div>
                  <p className="lab-hint">{t.paper}</p>
                </>
              ) : (
                <div className="kun-result">
                  <p className={`kun-verdict ${picked === now.item.shape ? 'is-right' : 'is-wrong'}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={picked === now.item.shape ? 'm5 12.5 4.5 4.5L19 7.5' : 'm7 7 10 10M17 7 7 17'} /></svg>{picked === now.item.shape ? t.right : t.wrong}</p>
                  <About item={now.item} lang={lang} t={t} />
                  {loneSwitch}
                  <div className="kun-actions"><button className="is-main" onClick={next} type="button">{step + 1 === quiz.length ? t.finish : t.next}</button></div>
                </div>
              )}
            </>
          )}
        </section>}
      </main>
    </Layout>
  );
}
