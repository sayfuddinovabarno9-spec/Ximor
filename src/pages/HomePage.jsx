import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandMark from "../components/BrandMark";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useLanguage } from "../context/LanguageContext";
import GamesRail from "../components/GamesRail";
import JournalFeed from "../components/JournalFeed";
import PreviewText from "../components/PreviewText";

const BACKEND = ''; // the API is on the same address as the site

const CATEGORY_COLORS = { all: "#5571d9", organik: "#4fae4e", anorganik: "#2a9d94", fizikaviy: "#a45ee5", analitik: "#ee8a2b", dtm: "#e5535b" };
const CATEGORY_SHORT = { all: "Σ", organik: "Or", anorganik: "An", fizikaviy: "Fk", analitik: "Al", dtm: "Ol" };

function Svg({ d, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function compact(value) {
  const n = Number(value);
  return Number.isFinite(n) ? new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n) : value;
}

export default function HomePage({ theme = "light", onThemeToggle }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [topics, setTopics] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${BACKEND}/api/forum/topics`)
      .then(r => (r.ok ? r.json() : []))
      .then(data => { if (alive) setTopics(Array.isArray(data) ? data.slice(0, 3) : []); })
      .catch(() => { if (alive) setTopics([]); });
    return () => { alive = false; };
  }, []);

  return (
    <div className="app home-tg" data-theme={theme}>
      <header className="home-bar">
        <Link to="/" className="home-brand" aria-label="ChOUZ Team">
          <BrandMark alt="" />
        </Link>
        <div className="home-bar-actions">
          <LanguageSwitcher />
          {onThemeToggle && (
            <button className="home-icon-btn" type="button" onClick={onThemeToggle} aria-label={t("header.theme")}>
              <Svg size={18} d={theme === "light" ? "M21 12.8A8.5 8.5 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z" : "M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"} />
            </button>
          )}
          <button className="home-cta-small" type="button" onClick={() => navigate("/forum")}>{t("nav.chat")}</button>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero">
          <h1><BrandMark /></h1>
          <p className="home-hero-sub">{t("home.intro")}</p>
          <div className="home-hero-actions">
            <button className="home-btn home-btn--primary" type="button" onClick={() => navigate("/forum")}>
              {t("home.openChat")}
            </button>
            <button className="home-btn" type="button" onClick={() => navigate("/oyinlar")}>
              {t("nav.games")}
            </button>
          </div>
        </section>

        <section className="home-section">
          <div className="home-section-head">
            <h2>{t("nav.games")}</h2>
            <Link to="/oyinlar">{t("news.allPapers")} →</Link>
          </div>
          <GamesRail row />
        </section>

        <section className="home-section">
          <div className="home-section-head">
            <h2>{t("home.questionFlow")}</h2>
            <Link to="/forum">{t("home.openChat")} →</Link>
          </div>
          <div className="home-posts">
            {topics === null && [0, 1, 2].map(i => <div className="home-post home-post--skeleton" key={i} />)}
            {topics?.map(topic => (
              <button type="button" className="home-post" key={topic.id} onClick={() => navigate(`/q/${topic.id}`)}>
                <span className="home-post-head">
                  <span className="home-post-avatar" style={{ "--c": CATEGORY_COLORS[topic.category] || "#5571d9" }}>
                    {CATEGORY_SHORT[topic.category] || "Σ"}
                  </span>
                  <span className="home-post-author">{topic.author}</span>
                  {topic.solved && <span className="home-post-solved">✓</span>}
                </span>
                <strong className="home-post-title"><PreviewText text={topic.title} /></strong>
                {topic.summary && <span className="home-post-text"><PreviewText text={topic.summary} /></span>}
                <span className="home-post-foot">
                  <span className="home-post-tags">{(topic.tags || []).slice(0, 3).map(tag => `#${tag}`).join(" ")}</span>
                  <span className="home-post-stats">↑ {compact(topic.score)} · {topic.answers} {t("forum.answers")}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="home-section-head">
            <h2>{t("news.latestPapers")}</h2>
            <Link to="/yangiliklar">{t("news.allPapers")} →</Link>
          </div>
          <div className="home-list"><JournalFeed limit={5} /></div>
        </section>

        <section className="home-join">
          <h2>{t("home.join")}</h2>
          <p>{t("home.joinText")}</p>
          <div className="home-hero-actions">
            <button className="home-btn home-btn--primary" type="button" onClick={() => navigate("/forum")}>{t("home.openChat")}</button>
          </div>
        </section>
      </main>

      <footer className="home-footer">© {new Date().getFullYear()} ChOUZ Team · chemolymp.uz · <Link to="/privacy">{t('nav.privacy')}</Link></footer>
    </div>
  );
}
