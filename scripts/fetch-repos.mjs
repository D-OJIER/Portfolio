// Saves a snapshot of my public GitHub repos to src/data/repos.json.
// Runs before every build; the site also refreshes the list live in the
// browser, so new repos show up without a rebuild. If GitHub can't be reached
// the existing snapshot is kept.
import { writeFile } from 'node:fs/promises';

const USER = 'D-OJIER';
const OUT = new URL('../src/data/repos.json', import.meta.url);

const pickFields = (r) => ({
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

try {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, { headers });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const repos = (await res.json()).filter((r) => !r.fork).map(pickFields);
  await writeFile(OUT, `${JSON.stringify({ user: USER, fetchedAt: new Date().toISOString(), repos }, null, 2)}\n`);
  console.log(`repos: saved ${repos.length} repos`);
} catch (err) {
  console.warn(`repos: kept the existing snapshot (${err.message})`);
}
