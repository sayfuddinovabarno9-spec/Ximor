// Latest papers from chemistry journals, read from Crossref (the public registry
// publishers deposit their article records in).
const JOURNALS = [
  { id: 'jacs',      short: 'JACS',               name: 'Journal of the American Chemical Society', issn: '1520-5126', url: 'https://pubs.acs.org/toc/jacsat/0/0' },
  { id: 'angew',     short: 'Angew. Chem.',       name: 'Angewandte Chemie Int. Ed.',      issn: '1521-3773', url: 'https://onlinelibrary.wiley.com/journal/15213773' },
  { id: 'natchem',   short: 'Nat. Chem.',         name: 'Nature Chemistry',                issn: '1755-4349', url: 'https://www.nature.com/nchem/' },
  { id: 'chemsci',   short: 'Chem. Sci.',         name: 'Chemical Science',                issn: '2041-6539', url: 'https://pubs.rsc.org/en/journals/journalissues/sc' },
  { id: 'accs',      short: 'ACS Cent. Sci.',     name: 'ACS Central Science',             issn: '2374-7951', url: 'https://pubs.acs.org/toc/acscii/0/0' },
  { id: 'orglett',   short: 'Org. Lett.',         name: 'Organic Letters',                 issn: '1523-7052', url: 'https://pubs.acs.org/toc/orlef7/0/0' },
  { id: 'joc',       short: 'J. Org. Chem.',      name: 'The Journal of Organic Chemistry', issn: '1520-6904', url: 'https://pubs.acs.org/toc/joceah/0/0' },
  { id: 'jacsau',    short: 'JACS Au',            name: 'JACS Au',                         issn: '2691-3704', url: 'https://pubs.acs.org/toc/jaaucr/0/0' },
  { id: 'natsynth',  short: 'Nat. Synth.',        name: 'Nature Synthesis',                issn: '2731-0582', url: 'https://www.nature.com/natsynth/' },
  { id: 'natcatal',  short: 'Nat. Catal.',        name: 'Nature Catalysis',                issn: '2520-1158', url: 'https://www.nature.com/natcatal/' },
  { id: 'acscatal',  short: 'ACS Catal.',         name: 'ACS Catalysis',                   issn: '2155-5435', url: 'https://pubs.acs.org/toc/accacs/0/0' },
  { id: 'chemcomm',  short: 'Chem. Commun.',      name: 'Chemical Communications',         issn: '1364-548X', url: 'https://pubs.rsc.org/en/journals/journalissues/cc' },
  { id: 'jmc',       short: 'J. Med. Chem.',      name: 'Journal of Medicinal Chemistry',  issn: '1520-4804', url: 'https://pubs.acs.org/toc/jmcmar/0/0' },
  { id: 'chemrev',   short: 'Chem. Rev.',         name: 'Chemical Reviews',                issn: '1520-6890', url: 'https://pubs.acs.org/toc/chreay/0/0' },
];

const REFRESH_MS = 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
const PER_JOURNAL = 12;
// Covers, mastheads, corrections and the like are not papers.
const NOT_A_PAPER = /^(issue (publication|editorial)|(outside |inside )?(front|back) cover|(outside|inside) (front|back)|cover (picture|feature|image)|frontispiece|contents list|graphical abstract|correction|corrigendum|erratum|retraction|publisher correction|author correction|expression of concern)/i;

const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻' };

function toUnicode(text, map) {
  const chars = [...text.replace(/<[^>]+>/g, '').trim()];
  return chars.every((c) => map[c]) ? chars.map((c) => map[c]).join('') : chars.join('');
}

// Crossref puts inline tags on their own indented lines, so a line break next to a tag may or
// may not have been a space. After an index, a new word gets one and the next element doesn't:
// "Cu₂₉ Nanocluster", "Ni₃Zn". Around italics, two letters in a row mean two words.
function cleanTitle(raw) {
  return String(raw || '')
    .replace(/\s*<(sub|sup)>([\s\S]*?)<\/\1>(\s*)(?=([\s\S]{0,3}))/gi, (_, tag, inner, after, next) => {
      const newWord = /^([a-z]|[A-Z][a-z]{2})/.test(next);
      const space = /\n/.test(after) ? newWord : Boolean(after);
      return toUnicode(inner, tag.toLowerCase() === 'sub' ? SUB : SUP) + (space ? ' ' : '');
    })
    .replace(/([\s\S]?)\n\s*(<[a-z][^>]*>)/gi, (_, before, tag) => before + (/[a-z:;]/i.test(before) ? ' ' : '') + tag)
    .replace(/(<\/[a-z][^>]*>)\n\s*(?=([\s\S]))/gi, (_, tag, next) => tag + (/[a-z(]/i.test(next) ? ' ' : ''))
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function authorLine(authors = []) {
  const names = authors.map((a) => [a.given, a.family].filter(Boolean).join(' ') || a.name).filter(Boolean);
  if (names.length <= 3) return names.join(', ');
  return `${names.slice(0, 2).join(', ')} … ${names[names.length - 1]}`;
}

function toArticle(item, journal) {
  const title = cleanTitle(item.title?.[0]);
  if (!title || !item.DOI || !item.author?.length || NOT_A_PAPER.test(title)) return null;
  return {
    id: item.DOI,
    journal: journal.id,
    title,
    authors: authorLine(item.author),
    date: item.created?.['date-time'] || null,
    url: `https://doi.org/${encodeURI(item.DOI)}`,
    // Not yet assigned to an issue: what ACS calls ASAP, others "early view".
    early: !item.volume && !item.issue,
    open: (item.license || []).some((l) => /creativecommons\.org/i.test(l.URL || '')),
  };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJournal(journal, attempt = 0) {
  const params = new URLSearchParams({
    filter: `issn:${journal.issn},type:journal-article`,
    sort: 'created',
    order: 'desc',
    rows: '30',
    select: 'DOI,title,author,created,license,volume,issue',
  });
  const response = await fetch(`https://api.crossref.org/works?${params}`, {
    headers: { 'User-Agent': 'ForumNewsFeed/1.0' },
    signal: AbortSignal.timeout(20000),
  });
  if ((response.status === 429 || response.status >= 500) && attempt < 2) {
    await wait(3000 * (attempt + 1));
    return fetchJournal(journal, attempt + 1);
  }
  if (!response.ok) throw new Error(`Crossref ${response.status}`);
  const data = await response.json();
  return (data.message?.items || []).map((item) => toArticle(item, journal)).filter(Boolean).slice(0, PER_JOURNAL);
}

const store = new Map(); // journal id -> { articles, nextAt }
let running = null;

// One journal at a time: Crossref refuses parallel requests from the same address.
async function refresh() {
  for (const journal of JOURNALS) {
    const entry = store.get(journal.id);
    if (entry && Date.now() < entry.nextAt) continue;
    try {
      store.set(journal.id, { articles: await fetchJournal(journal), nextAt: Date.now() + REFRESH_MS });
    } catch (err) {
      console.warn(`[journals] ${journal.id}: ${err.message}`);
      store.set(journal.id, { articles: entry?.articles || [], nextAt: Date.now() + RETRY_MS });
    }
    await wait(300);
  }
}

function ensureFresh() {
  const stale = JOURNALS.some((j) => !store.has(j.id) || Date.now() >= store.get(j.id).nextAt);
  if (stale && !running) running = refresh().finally(() => { running = null; });
}

function getJournalFeed() {
  ensureFresh();
  return {
    // Still collecting after a restart: the site asks again shortly.
    loading: JOURNALS.some((j) => !store.has(j.id)),
    journals: JOURNALS.map(({ id, short, name, url }) => ({ id, short, name, url })),
    articles: [...store.values()]
      .flatMap((entry) => entry.articles)
      .sort((a, b) => new Date(b.date) - new Date(a.date)),
  };
}

module.exports = { getJournalFeed, cleanTitle, toArticle };
