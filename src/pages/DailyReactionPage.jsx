import { useEffect, useRef, useState } from 'react';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { REACTIONS, TEXT } from '../utils/dailyReactions';
import { makeReactionCard } from '../utils/reactionCard';
import { ION_TEXT } from '../utils/ionScene';
import IonStage from '../components/IonStage';
import copyToClipboard from '../utils/copyToClipboard';
import '../daily-reaction.css';
import '../ions.css';

const STORE = 'kun_reaksiyasi';
const load = () => {
  try { return JSON.parse(localStorage.getItem(STORE)) || { answers: {} }; } catch { return { answers: {} }; }
};

// Digits after a letter or bracket are subscripts; digits before a formula are coefficients.
function Formula({ text }) {
  return text.split(/((?<=[A-Za-z)])\d+)/).map((part, index) => (index % 2 ? <sub key={index}>{part}</sub> : part));
}

const streakOf = (answers) => {
  let count = 0;
  for (const reaction of REACTIONS) {
    if (!answers[reaction.id]) continue;
    count = answers[reaction.id] === reaction.answer ? count + 1 : 0;
  }
  return count;
};

function Flask({ reaction, playing, onReveal, runId, finished, lang }) {
  const [ions, setIons] = useState(false);
  const video = useRef(null);
  const done = useRef(false);

  useEffect(() => {
    const element = video.current;
    done.current = false;
    if (!playing) return undefined;
    element.currentTime = 0;
    // If the phone refuses to play, the finished picture is shown instead.
    element.play().catch(() => { done.current = true; onReveal(); });
    return () => element.pause();
  }, [playing, runId]); // eslint-disable-line react-hooks/exhaustive-deps

  const reveal = () => {
    if (done.current || !playing) return;
    done.current = true;
    onReveal();
  };
  return (
    <div className="kun-stage">
      <img alt="" className={finished && !playing ? 'is-on' : ''} src={reaction.after || `/kun/${reaction.id}-end.jpg`} />
      <video
        className={finished && !playing ? '' : 'is-on'}
        muted playsInline poster={reaction.before || `/kun/${reaction.id}-start.jpg`} preload="auto" ref={video}
        src={reaction.clip || `/kun/${reaction.id}.mp4`}
        onEnded={reveal} onError={reveal}
        onTimeUpdate={(event) => event.currentTarget.currentTime >= reaction.reveal && reveal()}
      />
      {finished && !ions && <button className="ion-open" onClick={() => setIons(true)} type="button">{ION_TEXT[lang].open}</button>}
      {finished && ions && <IonStage lang={lang} onClose={() => setIons(false)} pair={[reaction.flask, reaction.added]} />}
    </div>
  );
}

export default function DailyReactionPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.uz;
  const [answers, setAnswers] = useState(() => load().answers);
  const [index, setIndex] = useState(() => {
    const first = REACTIONS.findIndex((reaction) => !load().answers[reaction.id]);
    return first < 0 ? REACTIONS.length - 1 : first;
  });
  const reaction = REACTIONS[index];
  const [phase, setPhase] = useState(() => (load().answers[reaction.id] ? 'result' : 'ask')); // ask → watch → result
  const [runId, setRunId] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState('');

  const choice = answers[reaction.id];
  const correct = choice === reaction.answer;
  const streak = streakOf(answers);

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);
  useEffect(() => { localStorage.setItem(STORE, JSON.stringify({ answers })); }, [answers]);

  const open = (next) => {
    setIndex(next);
    setPlaying(false);
    setPhase(answers[REACTIONS[next].id] ? 'result' : 'ask');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const answer = (id) => {
    if (phase !== 'ask') return;
    setAnswers((current) => ({ ...current, [reaction.id]: id }));
    setPhase('watch');
    setPlaying(true);
    setRunId((value) => value + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const replay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPlaying(true);
    setRunId((value) => value + 1);
  };
  const restart = () => {
    setAnswers({});
    setIndex(0);
    setPhase('ask');
    setPlaying(false);
  };

  const share = async () => {
    const url = 'https://chemolymp.uz/kun';
    const text = `${t.title} #${index + 1}: ${correct ? t.cardRight : t.cardWrong}. ${t.cardAsk}`;
    try {
      const blob = await makeReactionCard({ reaction, number: index + 1, correct, streak, t });
      const file = new File([blob], `kun-reaksiyasi-${index + 1}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text} ${url}` });
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
    if (await copyToClipboard(`${text} ${url}`)) {
      setNote(t.copied);
      setTimeout(() => setNote(''), 2000);
    }
  };

  const showResult = phase === 'result';
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun">
        <Flask
          finished={showResult} key={`${reaction.id}${runId}`} lang={TEXT[language] ? language : 'uz'} playing={playing} reaction={reaction} runId={runId}
          onReveal={() => setPhase('result')}
        />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            <span className="lab-count">{index + 1} / {REACTIONS.length}</span>
          </header>
            <div aria-label={`${t.day} ${index + 1} / ${REACTIONS.length}`} className="kun-days">
              {REACTIONS.map((item, i) => {
                const given = answers[item.id];
                const hidden = i === index && phase === 'watch';
                const state = !given || hidden ? '' : given === item.answer ? 'is-right' : 'is-wrong';
                return (
                  <button
                    aria-current={i === index} className={state} disabled={phase === 'watch' || (!given && i !== index)}
                    key={item.id} onClick={() => open(i)} type="button"
                  >{i + 1}</button>
                );
              })}
            </div>

          <div className="kun-formula">
            <div><strong><Formula text={reaction.flask} /></strong><span>{reaction.flaskName[language] || reaction.flaskName.uz}</span></div>
            <i>+</i>
            <div><strong><Formula text={reaction.added} /></strong><span>{reaction.addedName[language] || reaction.addedName.uz}</span></div>
          </div>

          {!showResult && <h2 className="kun-question">{phase === 'watch' ? t.watching : t.question}</h2>}
          {!showResult && (
            <div className="kun-options">
              {reaction.options.map((option) => (
                <button
                  className={choice === option.id ? 'is-picked' : ''} disabled={phase !== 'ask'} key={option.id}
                  onClick={() => answer(option.id)} type="button"
                >{option.text[language] || option.text.uz}</button>
              ))}
            </div>
          )}

          {showResult && (
            <div aria-live="polite" className="kun-result">
              <p className={`kun-verdict ${correct ? 'is-right' : 'is-wrong'}`}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={correct ? 'm5 12.5 4.5 4.5L19 7.5' : 'M7 7l10 10M17 7 7 17'} /></svg>
                {correct ? t.right : t.wrong}
                {correct && streak > 1 && <span>{t.streak}: {streak}</span>}
              </p>
              <p className="kun-answer">{reaction.done[language] || reaction.done.uz}</p>
              {reaction.equation && <p className="kun-equation"><Formula text={reaction.equation} /></p>}
              <p className="kun-why">{reaction.why[language] || reaction.why.uz}{reaction.sped && <small> {t.sped}</small>}</p>
              <div className="kun-actions">
                {index < REACTIONS.length - 1
                  ? <button className="is-main" onClick={() => open(index + 1)} type="button">{t.next}</button>
                  : <button className="is-main" onClick={restart} type="button">{t.restart}</button>}
                <button onClick={share} type="button">{note || t.share}</button>
                <button onClick={replay} type="button">{t.again}</button>
              </div>
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
