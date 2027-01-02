import { useEffect, useRef, useState } from 'react';

const FILE = '/alanga';
const FLARE = 1.3; // seconds into the clip when the colour is clear
const play = (element) => element?.play().catch(() => {});

// One burner. sample: { key, id } or null for the bare blue flame; each new key puts the salt in again.
export default function FlameStage({ sample, glass, onReveal }) {
  const [burning, setBurning] = useState(null); // key of the sample whose endless clip has taken over
  const [entered, setEntered] = useState(null);
  const loop = useRef(null);
  const told = useRef(null);
  const key = sample?.key;
  const name = sample?.id || 'idle';
  const reveal = () => { if (key && told.current !== key) { told.current = key; onReveal?.(); } };
  const settle = () => { if (loop.current) { loop.current.currentTime = 0; play(loop.current); } };
  // Phones may refuse to play a video (power saving): the still picture is shown instead, and the game goes on.
  useEffect(() => {
    if (!key) return undefined;
    const timer = setTimeout(reveal, 4000);
    return () => clearTimeout(timer);
  });
  return (
    <div className="kun-stage flame-stage">
      <img alt="" className="is-on" src={`${FILE}/idle.jpg`} />
      <video autoPlay className="is-on" loop muted playsInline src={`${FILE}/idle.mp4`} />
      {sample && (
        <>
          <video
            className={`flame-in ${entered === key ? 'is-on' : ''}`} key={`in${key}`} muted playsInline preload="auto" ref={(element) => { if (element && !element.dataset.begun) { element.dataset.begun = '1'; play(element); } }} src={`${FILE}/${name}-in.mp4`}
            onEnded={settle} onError={() => { reveal(); settle(); }} onPlaying={() => setEntered(key)} onTimeUpdate={(event) => event.currentTarget.currentTime > FLARE && reveal()}
          />
          <video className={burning === key ? 'is-on' : ''} key={`on${key}`} loop muted onPlaying={() => setBurning(key)} playsInline poster={`${FILE}/${name}.jpg`} preload="auto" ref={loop} src={`${FILE}/${name}.mp4`} />
        </>
      )}
      <div className={`flame-glass ${glass ? 'is-on' : ''}`}>
        {glass && <video autoPlay className="is-on" key={name} loop muted playsInline poster={`${FILE}/${name}-k.jpg`} src={`${FILE}/${name}-k.mp4`} />}
      </div>
    </div>
  );
}
