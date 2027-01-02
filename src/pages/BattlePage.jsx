import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BOARD_TEXT, MixGrid, NameFields, fill, pairKey, withName } from '../components/FlaskBoard';
import IonStage from '../components/IonStage';
import { ION_TEXT } from '../utils/ionScene';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import useBattle from '../hooks/useBattle';
import { BATTLE_TEXT } from '../utils/battleText';
import { SOLUTIONS, mixAny } from '../utils/flaskLab';
import { qrRows } from '../utils/qr';
import '../daily-reaction.css';
import '../flask-lab.css';
import '../battle.css';

const LINK = 'https://chemolymp.uz/jang';
const clock = (ms) => { const left = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; };

function useWideScreen() {
  const [query] = useState(() => window.matchMedia('(min-width: 1000px)'));
  const [wide, setWide] = useState(query.matches);
  useEffect(() => {
    const change = () => setWide(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, [query]);
  return wide;
}

function Timer({ until }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, []);
  const left = until - now;
  return <time className={`battle-time ${left < 30000 ? 'is-late' : ''}`}>{clock(left)}</time>;
}

function QrCode({ text }) {
  const path = qrRows(text).map((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('');
  return <svg aria-hidden="true" className="battle-qr" shapeRendering="crispEdges" viewBox="-3 -3 35 35"><path d={path} /></svg>;
}

function Choice({ value, options, label, onChange }) {
  return (
    <div className="lab-tabs is-three">
      {options.map((option) => <button aria-pressed={option === value} key={option} onClick={() => onChange(option)} type="button">{label(option)}</button>)}
    </div>
  );
}

// Rows slide to their new place when the order changes.
function Board({ room, t, onRemove, wide }) {
  const playing = room.state === 'play';
  const rows = wide ? Math.ceil(room.players.length / 2) : room.players.length; // two columns for a big class
  const place = (index) => `translate(${index < rows ? '0' : 'calc(100% + 16px)'}, calc(${index % rows} * var(--row)))`;
  return (
    <section className={`battle-board ${wide ? 'is-wide' : ''}`}>
      <h2>{room.state === 'lobby' ? t.players : t.board}{room.state === 'lobby' && room.players.length > 0 && <small>{room.players.length}</small>}</h2>
      {room.players.length === 0 ? <p className="lab-hint">{t.nobody}</p> : (
        <ol style={{ height: `calc(${rows} * var(--row))` }}>
          {[...room.players].map((player, index) => ({ player, index })).sort((a, b) => a.player.id - b.player.id).map(({ player, index }) => (
            <li className={`${player.id === room.me?.id ? 'is-me' : ''} ${playing && player.solved !== null ? 'is-solved' : ''}`} key={player.id} style={{ transform: place(index) }}>
              <span>{index + 1}</span>
              <b>{player.name}</b>
              {room.state !== 'lobby' && (
                <em>{playing && player.solved === null ? fill(t.tests, { n: player.score }) : player.solved !== null ? <><i>{playing ? t.found : clock(player.solved)}</i> +{player.won}</> : '–'}</em>
              )}
              {room.state !== 'lobby' && <strong>{player.points}</strong>}
              {onRemove && !playing && <button aria-label={fill(t.remove, { n: player.name })} onClick={() => onRemove(player)} type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg></button>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Answer({ room, lang, t }) {
  const [pair, setPair] = useState(null);
  const pairs = room.answer.flatMap((a, i) => room.answer.slice(i + 1).map((b) => [a, b, mixAny(a, b).equation])).filter((item) => item[2]);
  return (
    <section className="battle-answer">
      <h2>{t.answer}</h2>
      <div className="lab-key">
        {room.answer.map((id, index) => <p key={id}><span>{index + 1}</span><b><Formula text={id} /></b>{SOLUTIONS.find((item) => item.id === id).name[lang]}</p>)}
      </div>
      {pairs.map(([a, b, equation]) => (
        <div className="battle-pair" key={equation}>
          <p className="kun-equation"><Formula text={equation} /></p>
          <button onClick={() => setPair([a, b])} type="button">{ION_TEXT[lang].open}</button>
          {pair?.[0] === a && pair[1] === b && <div className="kun-stage"><IonStage lang={lang} onClose={() => setPair(null)} pair={pair} /></div>}
        </div>
      ))}
    </section>
  );
}

function Play({ room, act, lang, t }) {
  const [run, setRun] = useState(null);
  const [open, setOpen] = useState(null);
  const [hidden, setHidden] = useState(null); // mixed, but the clip has not shown the result yet
  const [extra, setExtra] = useState({}); // results that the next refresh will also bring
  const [names, setNames] = useState({});
  const [right, setRight] = useState(null);
  const [busy, setBusy] = useState(false);
  const all = { ...room.me.results, ...extra };
  const seen = Object.fromEntries(Object.entries(all).filter(([key]) => key !== hidden));
  const locked = busy || hidden !== null;

  const tap = async (a, b) => {
    const key = pairKey(a, b);
    setOpen(key);
    if (seen[key]) { setRun(newRun(seen[key])); return; }
    setBusy(true);
    setHidden(key);
    const result = await act('mix', { a, b });
    setBusy(false);
    if (!result) { setHidden(null); setOpen(null); return; }
    setExtra((current) => ({ ...current, [key]: result.effect }));
    setRun(newRun(result.effect));
  };
  const check = async () => {
    setBusy(true);
    const result = await act('check', { names: room.colours.map((_, index) => names[index]) });
    setBusy(false);
    if (result && !result.solved) setRight(result.right);
  };
  return (
    <main className="kun lab is-pinned">
      <FlaskStage onReveal={() => setHidden(null)} run={run} />
      <section className="kun-panel">
        <header className="kun-head">
          <h1>{fill(t.round, { n: room.round })}</h1>
          <span className="lab-count">{t.mixes}: <b>{Object.keys(seen).length + room.me.fails}</b></span>
          <Timer until={room.until} />
        </header>
        {room.me.solved ? (
          <p className="kun-verdict is-right"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{fill(t.solved, { n: room.me.won })}</p>
        ) : (
          <p className="lab-given"><span>{t.given}:</span> {room.given.map((id, index) => <span className="is-item" key={id}>{index > 0 && ', '}<b><Formula text={id} /></b></span>)}</p>
        )}
        <MixGrid colours={room.colours} frozen={room.me.solved} lang={lang} locked={locked} onTap={tap} open={open} results={seen} />
        {room.me.solved ? <p className="lab-hint">{t.othersPlay}</p> : (
          <>
            <NameFields disabled={locked} given={room.given} lang={lang} names={names} onName={(index, id) => { setRight(null); setNames((current) => withName(current, index, id)); }} size={room.size} />
            {right !== null && <p aria-live="polite" className="lab-hint is-wrong">{fill(t.fixed, { k: right, n: room.size })}</p>}
            <div className="kun-actions"><button className="is-main" disabled={locked || right !== null || Object.keys(names).length < room.size} onClick={check} type="button">{t.check}</button></div>
          </>
        )}
        <Board room={room} t={t} />
        {room.host && <div className="kun-actions"><button className="is-wide" onClick={() => act('finish')} type="button">{t.finish}</button></div>}
      </section>
    </main>
  );
}

function JoinForm({ join, t, code: fixed, error }) {
  const [params] = useSearchParams();
  const [code, setCode] = useState(fixed || (params.get('k') || '').replace(/\D/g, '').slice(0, 6));
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); await join(code, name); setBusy(false); };
  return (
    <form className="battle-form" onSubmit={submit}>
      {!fixed && <label>{t.code}<input autoComplete="off" className="is-code" inputMode="numeric" maxLength={7} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" value={code} /></label>}
      <label>{t.name}<input autoComplete="given-name" maxLength={20} onChange={(event) => setName(event.target.value)} value={name} /></label>
      {error && <p className="lab-hint is-wrong" role="alert">{error}</p>}
      <button className="battle-main" disabled={busy} type="submit">{fixed ? t.alsoMe : t.enter}</button>
    </form>
  );
}

export default function BattlePage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = BATTLE_TEXT[language] ? language : 'uz';
  const t = { ...BOARD_TEXT[lang], ...BATTLE_TEXT[lang] };
  const { keys, room, error, act, create, join, leave } = useBattle();
  const [size, setSize] = useState(4);
  const [minutes, setMinutes] = useState(10);
  const [from, setFrom] = useState(null); // which form an error belongs to
  const [busy, setBusy] = useState(false);
  const [params] = useSearchParams();
  const wideScreen = useWideScreen();
  const problem = error && (t.errors[error] || t.errors.net);

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t.title]);
  // A link to another room takes this phone out of its old one.
  const linked = params.get('k');
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (linked && keys && !keys.host && keys.code !== linked) leave();
  }, [linked, keys, leave]);
  const top = `${room?.state}${room?.round}`;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [top]);

  const flasks = (n) => fill((n > 4 && t.flasksMany) || t.flasks, { n });
  const settings = (
    <div className="battle-settings">
      <Choice label={flasks} onChange={setSize} options={[4, 5, 6]} value={size} />
      <Choice label={(n) => fill(t.minutes, { n })} onChange={setMinutes} options={[5, 10, 15]} value={minutes} />
    </div>
  );
  const go = async (work) => { setBusy(true); await work(); setBusy(false); };
  const quit = () => {
    const sure = room?.host ? t.closeSure : t.leaveSure;
    if (!room || window.confirm(sure)) leave();
  };

  const page = () => {
    if (!keys) return (
      <main className="battle">
        <header><h1>{t.title}</h1><p>{t.intro}</p></header>
        <div className="battle-doors">
          <section className="battle-card"><h2>{t.join}</h2><JoinForm error={from === 'create' ? null : problem} join={(...values) => { setFrom('join'); return join(...values); }} t={t} /></section>
          <section className="battle-card">
            <h2>{t.create}</h2><p>{t.createNote}</p>{settings}
            {from === 'create' && problem && <p className="lab-hint is-wrong" role="alert">{problem}</p>}
            <button className="battle-main" disabled={busy} onClick={() => { setFrom('create'); go(() => create({ size, minutes })); }} type="button">{t.open}</button>
          </section>
        </div>
      </main>
    );
    if (!room) return <main className="battle"><p className="lab-hint">{problem || '…'}</p></main>;
    if (room.state === 'play' && room.me) return <Play act={act} key={room.round} lang={lang} room={room} t={t} />;

    const removal = room.host ? (player) => window.confirm(fill(t.removeSure, { n: player.name })) && act('remove', { id: player.id }) : undefined;
    const lobby = room.state === 'lobby';
    const ended = room.state === 'end';
    const many = room.host && !lobby && room.players.length > 12 && wideScreen;
    return (
      <main className={`battle ${room.host ? 'is-screen' : ''}`}>
        <header className="battle-head">
          <h1>{lobby ? t.title : ended ? t.over : fill(t.round, { n: room.round })}</h1>
          {room.host && !lobby && <span className="battle-small">{t.code} <b>{room.code}</b></span>}
          {room.state === 'play' && <Timer until={room.until} />}
          <button className="lab-clear" onClick={quit} type="button">{t.leave}</button>
        </header>
        <div className={room.host || ended ? `battle-doors ${many ? 'is-many' : ''}` : ''}>
          <div className="battle-side">
            {room.host && lobby && (
              <section className="battle-card battle-invite">
                <div><p>{t.visit}</p><b>chemolymp.uz/jang</b><strong>{room.code.slice(0, 3)} {room.code.slice(3)}</strong><p>{t.scan}</p></div>
                <QrCode text={`${LINK}?k=${room.code}`} />
              </section>
            )}
            {!room.host && <p className="battle-wait">{!lobby && <b>{fill(t.place, { k: room.players.findIndex((player) => player.id === room.me.id) + 1, n: room.players.length })}</b>}{lobby ? t.wait : t.waitNext}</p>}
            {room.host && room.state !== 'play' && (
              <section className="battle-card">
                {settings}
                {problem && <p className="lab-hint is-wrong" role="alert">{problem}</p>}
                <button className="battle-main" disabled={busy || room.players.length === 0} onClick={() => go(() => act('start', { size, minutes }))} type="button">{lobby ? t.start : t.next}</button>
                {!room.me && <JoinForm code={room.code} join={join} t={t} />}
              </section>
            )}
            {room.host && room.state === 'play' && (
              <section className="battle-card">
                <p className="lab-given"><span>{t.given}:</span></p>
                <div className="battle-given">{room.given.map((id) => <b key={id}><Formula text={id} /></b>)}</div>
                <button className="battle-main is-quiet" onClick={() => act('finish')} type="button">{t.finish}</button>
              </section>
            )}
            {ended && room.answer && <div className="battle-card"><Answer lang={lang} room={room} t={t} /></div>}
          </div>
          <div className="battle-card"><Board onRemove={removal} room={room} t={t} wide={many} /></div>
        </div>
      </main>
    );
  };
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      {page()}
      {room && error === 'net' && <p className="battle-net" role="status">{problem}</p>}
    </Layout>
  );
}
