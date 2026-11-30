import { useEffect, useState } from 'react';
import snapshot from '../data/repos.json';

const CACHE_KEY = 'repos-cache';
const CACHE_MS = 30 * 60 * 1000; // re-check GitHub at most every 30 minutes

const fromApi = (r) => ({
  name: r.name,
  description: r.description,
  language: r.language,
  stars: r.stargazers_count,
  homepage: r.homepage || null,
  topics: r.topics ?? [],
  pushedAt: r.pushed_at,
  url: r.html_url,
  archived: r.archived,
});

function readCache() {
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    return c && Date.now() - c.at < CACHE_MS ? c : null;
  } catch {
    return null;
  }
}

/**
 * My public repos: starts from the build-time snapshot, then refreshes from
 * the GitHub API so newly created repos appear without a rebuild.
 * `source` is 'live' once the fresh list has arrived.
 */
export function useRepos() {
  const cached = readCache();
  const [state, setState] = useState(() =>
    cached
      ? { repos: cached.repos, source: 'live', at: cached.at }
      : { repos: snapshot.repos, source: 'snapshot', at: Date.parse(snapshot.fetchedAt) },
  );

  useEffect(() => {
    if (cached) return undefined;
    const ctrl = new AbortController();
    fetch(`https://api.github.com/users/${snapshot.user}/repos?per_page=100&sort=pushed`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        const repos = data.filter((r) => !r.fork).map(fromApi);
        const at = Date.now();
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at, repos }));
        } catch {
          /* storage unavailable */
        }
        setState({ repos, source: 'live', at });
      })
      .catch(() => {
        /* offline or rate-limited: keep the snapshot */
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
