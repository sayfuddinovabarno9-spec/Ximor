import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandMark from "../components/BrandMark";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useLanguage } from "../context/LanguageContext";
import { avatarBg } from "../utils/avatarColor";
import { formatChemicalText } from "../utils/chemistryText";

const BACKEND = import.meta.env.VITE_API_URL || "http://localhost:3002";

const FEATURES = [
  { titleKey: "home.feature1Title", textKey: "home.feature1Text", color: "#3390ec", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { titleKey: "home.feature2Title", textKey: "home.feature2Text", color: "#a45ee5", icon: "M9 3h6M10 3v6l-5 10a1 1 0 0 0 .9 1.5h12.2A1 1 0 0 0 19 19L14 9V3M8 15h8" },
  { titleKey: "home.feature3Title", textKey: "home.feature3Text", color: "#ee8a2b", icon: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM5 5H3v3a4 4 0 0 0 4 4M19 5h2v3a4 4 0 0 1-4 4" },
  { titleKey: "home.feature4Title", textKey: "home.feature4Text", color: "#4fae4e", icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" },
];

const CATEGORY_COLORS = { all: "#3390ec", organik: "#4fae4e", anorganik: "#5c6bd6", fizikaviy: "#a45ee5", analitik: "#ee8a2b", dtm: "#e5535b" };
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
  const [experts, setExperts] = useState([]);

  useEffect(() => {
    let alive = true;
    fetch(`${BACKEND}/api/forum/topics`)
      .then(r => (r.ok ? r.json() : []))
      .then(data => { if (alive) setTopics(Array.isArray(data) ? data.slice(0, 3) : []); })
      .catch(() => { if (alive) setTopics([]); });
    fetch(`${BACKEND}/api/forum/stats`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => { if (alive) setExperts(Array.isArray(data?.topExperts) ? data.topExperts.slice(0, 5) : []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const roadmap = [
    { label: t("home.now"), text: t("home.nowItems"), state: "now" },
    { label: t("home.next"), text: t("home.nextItems"), state: "next" },
    { label: t("home.later"), text: t("home.laterItems"), state: "later" },
  ];

  return (
    <div className="app home-tg" data-theme={theme}>
      <header className="home-bar">
        <Link to="/" className="home-brand" aria-label="ChOUZ Team">
          <span className="home-brand-icon"><BrandMark variant="mark" alt="" /></span>
          <span>
            <strong>ChOUZ Team</strong>
            <small>{t("home.chemistryChat")}</small>
          </span>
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
          <span className="home-hero-logo"><BrandMark variant="mark" alt="" /></span>
          <h1>ChOUZ Team</h1>
          <p className="home-hero-sub">{t("home.intro")}</p>
          <div className="home-hero-actions">
            <button className="home-btn home-btn--primary" type="button" onClick={() => navigate("/forum")}>
              {t("home.openChat")}
            </button>
            <button className="home-btn" type="button" onClick={() => navigate("/reyting")}>
              {t("nav.ranking")}
            </button>
          </div>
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
                  <span className="home-post-avatar" style={{ "--c": CATEGORY_COLORS[topic.category] || "#3390ec" }}>
                    {CATEGORY_SHORT[topic.category] || "Σ"}
                  </span>
                  <span className="home-post-author">{topic.author}</span>
                  {topic.solved && <span className="home-post-solved">✓</span>}
                </span>
                <strong className="home-post-title">{formatChemicalText(topic.title)}</strong>
                {topic.summary && <span className="home-post-text">{topic.summary}</span>}
                <span className="home-post-foot">
                  <span className="home-post-tags">{(topic.tags || []).slice(0, 3).map(tag => `#${tag}`).join(" ")}</span>
                  <span className="home-post-stats">↑ {compact(topic.score)} · {topic.answers} {t("forum.answers")}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="home-columns">
          <section className="home-section">
            <div className="home-section-head"><h2>{t("home.features")}</h2></div>
            <div className="home-list">
              {FEATURES.map(f => (
                <div className="home-list-row" key={f.titleKey}>
                  <span className="home-list-icon" style={{ background: f.color }}><Svg d={f.icon} size={18} /></span>
                  <span>
                    <strong>{t(f.titleKey)}</strong>
                    <small>{t(f.textKey)}</small>
                  </span>
                </div>
              ))}
            </div>
          </section>

          {experts.length > 0 && (
            <section className="home-section">
              <div className="home-section-head">
                <h2>{t("insights.topUsers")}</h2>
                <Link to="/reyting">{t("nav.ranking")} →</Link>
              </div>
              <div className="home-list">
                {experts.map((person, index) => (
                  <Link className="home-list-row" key={person.username || person.name} to={person.username ? `/u/${person.username}` : "/reyting"}>
                    <span className="home-avatar" style={{ background: avatarBg(person.initials || person.name || "?") }}>{person.initials}</span>
                    <span>
                      <strong>{person.name}</strong>
                      <small>{person.role}</small>
                    </span>
                    <b className="home-rank">{index + 1}</b>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <section className="home-section">
          <div className="home-card">
            <h2>{t("home.aboutHeading")}</h2>
            <p>{t("home.aboutText")}</p>
            <div className="home-roadmap">
              {roadmap.map(step => (
                <div className={`home-step home-step--${step.state}`} key={step.state}>
                  <span className="home-step-dot" />
                  <span>
                    <strong>{step.label}</strong>
                    <small>{step.text}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-join">
          <h2>{t("home.join")}</h2>
          <p>{t("home.joinText")}</p>
          <div className="home-hero-actions">
            <button className="home-btn home-btn--primary" type="button" onClick={() => navigate("/forum")}>{t("home.openChat")}</button>
            <button className="home-btn" type="button" onClick={() => navigate("/olimpiadalar")}>{t("home.community")}</button>
          </div>
        </section>
      </main>

      <footer className="home-footer">© {new Date().getFullYear()} ChOUZ Team · chemolymp.uz · <Link to="/privacy">{t('nav.privacy')}</Link></footer>
    </div>
  );
}
