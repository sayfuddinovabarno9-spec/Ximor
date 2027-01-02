import { useRef, useState } from 'react';
import { ION_TEXT } from '../utils/ionScene';
import IonStage from './IonStage';
import '../ions.css';

// Every playback gets its own number, also after the flask has been reset.
let lastRun = 0;
export const newRun = (effect) => { lastRun += 1; return { id: lastRun, effect }; };

// Seconds into a clip when the result is clear; tinted solutions show their colour later.
const revealAt = (effect) => (['whiteblue', 'whiteyellow', 'cui'].includes(effect) ? 3.4 : 2.5);

export function Formula({ text }) {
  return text.split(/((?<=[A-Za-z)])\d+)/).map((part, index) => (index % 2 ? <sub key={index}>{part}</sub> : part));
}

// pair: the two substances in the flask, given only when they are no longer a secret.
export default function FlaskStage({ run, onReveal, pair, lang }) {
  const key = pair?.join('+');
  const [ions, setIons] = useState(null);
  const [shown, setShown] = useState(0);
  const [failed, setFailed] = useState(0);
  const done = useRef(0);
  const reveal = () => {
    if (!run || done.current === run.id) return;
    done.current = run.id;
    onReveal();
  };
  const fail = () => { setFailed(run.id); reveal(); };
  return (
    <div className={`kun-stage is-flask ${run && shown === run.id ? 'is-close' : ''}`}>
      <img alt="" className="is-on" src="/kolba/start.jpg" />
      {run && failed === run.id && <img alt="" className="is-on" src={`/kolba/${run.effect}-end.jpg`} />}
      {run && failed !== run.id && (
        <video
          className={shown === run.id ? 'is-on' : ''} key={run.id} muted playsInline preload="auto" src={`/kolba/${run.effect}.mp4`}
          ref={(element) => { if (element && element.paused && !element.dataset.begun) { element.dataset.begun = '1'; element.play().catch((error) => error.name !== 'AbortError' && fail()); } }}
          onEnded={reveal} onError={fail} onPlaying={() => setShown(run.id)}
          onTimeUpdate={(event) => event.currentTarget.currentTime >= revealAt(run.effect) && reveal()}
        />
      )}
      {pair && ions !== key && <button className="ion-open" onClick={() => setIons(key)} type="button">{(ION_TEXT[lang] || ION_TEXT.uz).open}</button>}
      {pair && ions === key && <IonStage key={key} lang={lang} onClose={() => setIons(null)} pair={pair} />}
    </div>
  );
}
