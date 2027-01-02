import { useEffect, useState } from 'react';

const BACKEND = ''; // the API is on the same address as the site
const EMPTY = { status: 'loading', journals: [], articles: [] };

export function useJournals() {
  const [feed, setFeed] = useState(EMPTY);

  useEffect(() => {
    let active = true;
    let timer;
    let tries = 0;
    const load = () => {
      fetch(`${BACKEND}/api/news/journals`)
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
        .then((data) => {
          if (!active) return;
          setFeed({ status: data.loading ? 'loading' : 'ready', journals: data.journals, articles: data.articles });
          // The very first time, the list fills up over about a minute.
          if (data.loading && tries < 15) { tries += 1; timer = setTimeout(load, 8000); }
        })
        .catch(() => { if (active) setFeed((current) => ({ ...current, status: 'error' })); });
    };
    load();
    return () => { active = false; clearTimeout(timer); };
  }, []);

  return feed;
}
