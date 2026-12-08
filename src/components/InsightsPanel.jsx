import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const BACKEND = import.meta.env.VITE_API_URL || 'http://localhost:3002';

function formatScore(value) {
  const score = Number(value);
  return Number.isFinite(score) ? new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(score) : value;
}

export default function InsightsPanel({ tags = [], onTagClick }) {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    let active = true;
    fetch(`${BACKEND}/api/forum/stats`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (active) setUsers(Array.isArray(data?.topExperts) ? data.topExperts : []);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <aside className="insights-panel" aria-label={t('insights.community')}>
      {users.length > 0 && (
        <section className="rail-section">
          <h3>{t('insights.topUsers')}</h3>
          <ol className="best-user-list">
            {users.slice(0, 5).map((person, index) => (
              <li className="best-user-row" key={person.username ?? person.name}>
                <span className="rank-badge">{String(index + 1).padStart(2, '0')}</span>
                {person.username ? (
                  <Link to={`/u/${person.username}`} className="leader-name">{person.name}</Link>
                ) : <span className="leader-name">{person.name}</span>}
                <b>{formatScore(person.score)}</b>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="rail-section popular-tags">
        <h3>{t('forum.trendingTags')}</h3>
        <p>{tags.map((tag, index) => (
          <span key={tag}>
            <button type="button" onClick={() => onTagClick?.(tag)}>#{tag}</button>{index < tags.length - 1 ? ', ' : ''}
          </span>
        ))}</p>
      </section>
    </aside>
  );
}
