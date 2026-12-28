import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import JournalFeed from './JournalFeed';

export default function InsightsPanel({ tags = [], onTagClick }) {
  const { t } = useLanguage();

  return (
    <aside className="insights-panel" aria-label={t('news.latestPapers')}>
      <section className="rail-section rail-papers">
        <h3>{t('news.latestPapers')}<Link to="/yangiliklar">{t('news.allPapers')} →</Link></h3>
        <JournalFeed limit={5} />
      </section>
      {tags.length > 0 && (
        <section className="rail-section popular-tags">
          <h3>{t('forum.trendingTags')}</h3>
          <p>{tags.map((tag, index) => (
            <span key={tag}>
              <button type="button" onClick={() => onTagClick?.(tag)}>#{tag}</button>{index < tags.length - 1 ? ', ' : ''}
            </span>
          ))}</p>
        </section>
      )}
    </aside>
  );
}
