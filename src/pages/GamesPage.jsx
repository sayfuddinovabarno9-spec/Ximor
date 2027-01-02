import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { GAMES, GAMES_TEXT, dailyState, progressOf } from '../utils/games';
import '../games.css';

// The picture comes alive under the mouse; the clip is fetched only then.
function Card({ game, t }) {
  const [live, setLive] = useState(false);
  const video = useRef(null);
  const [title, text] = t[game.id];
  const progress = progressOf(game.id);
  const mouse = (event, on) => event.pointerType === 'mouse' && game.video && setLive(on);
  return (
    <Link className="game-card" onPointerEnter={(event) => mouse(event, true)} onPointerLeave={(event) => mouse(event, false)} to={`/${game.id}`}>
      <div className="game-pic">
        <img alt="" loading="lazy" src={game.image} />
        {live && <video autoPlay loop muted onPlaying={() => video.current?.classList.add('is-on')} playsInline ref={video} src={game.video} />}
      </div>
      <div className="game-text">
        <h2>{title}</h2>
        <p>{text}</p>
        {progress && <div className="game-bar"><i><b style={{ width: `${(progress[0] / progress[1]) * 100}%` }} /></i><span>{progress[0]} / {progress[1]}</span></div>}
      </div>
    </Link>
  );
}

export default function GamesPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const t = GAMES_TEXT[language] || GAMES_TEXT.uz;
  const [daily] = useState(dailyState);
  const [first, ...others] = GAMES;
  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="games">
        <header><h1>{t.title}</h1><p>{t.intro}</p></header>
        <Link className="game-hero" to="/kolba">
          <div className="game-text">
            <p className="game-day">{t.today} #{daily.day}{daily.streak > 1 && <span>{t.streak}: {daily.streak}</span>}</p>
            <h2>{t.kolba[0]}</h2>
            <p>{t.kolba[1]}</p>
            <strong className={daily.done ? 'is-done' : ''}>{daily.done ? t.solved : t.play}</strong>
          </div>
          <div className="game-pic"><img alt="" src={first.image} /><video autoPlay muted onPlaying={(event) => event.currentTarget.classList.add('is-on')} playsInline src={first.video} /></div>
        </Link>
        <div className="games-grid">{others.map((game) => <Card game={game} key={game.id} t={t} />)}</div>
      </main>
    </Layout>
  );
}
