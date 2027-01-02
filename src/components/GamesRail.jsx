import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { GAMES, GAMES_TEXT, progressOf } from '../utils/games';
import '../games.css';

// The games as a short list (beside the forum) or as a row of pictures (home page).
export default function GamesRail({ row }) {
  const { language } = useLanguage();
  const t = GAMES_TEXT[language] || GAMES_TEXT.uz;
  const list = row ? GAMES.filter((game) => ['kolba', 'alanga', 'molekula', 'laboratoriya'].includes(game.id)) : GAMES;
  return (
    <div className={row ? 'games-row' : 'games-rail'}>
      {list.map(({ id, image }) => {
        const progress = progressOf(id);
        return (
          <Link key={id} to={`/${id}`}>
            <img alt="" loading="lazy" src={image} />
            <span>{t[id][0]}</span>
            {!row && progress?.[0] > 0 && <small>{progress[0]}/{progress[1]}</small>}
          </Link>
        );
      })}
    </div>
  );
}
