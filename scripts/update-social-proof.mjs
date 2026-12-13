// Regenerates src/data/social-proof.json from the public GitHub API.
//
// Scope is deliberate: Axion-originated engineering repositories only.
// Curated lists, forks of other projects and legacy repositories are excluded
// so the numbers count only work on software Axion builds and maintains.
//
// "External contributor" means the author of a merged pull request, excluding
// the Axion owner account (finneh4249) and automated bot accounts. Run this
// script, review the diff, and commit the regenerated JSON when an engineering
// milestone lands (external merges, releases). The site renders from the JSON
// at build time; if the API is unreachable the existing JSON is left untouched.
// .github/workflows/social-proof.yml runs this weekly and opens a pull request
// whenever the data changes, so the published figures stay fresh without
// manual copying. Totals always count every merged PR found; the recentMerges
// feed is capped at the latest 50 so the component scales to hundreds of
// contributors without layout changes.

import { writeFile } from 'node:fs/promises';

const OWNER = 'Axion-AU';
const REPOSITORIES = ['quarantinecheck', 'bundlebound', 'slopcheck-action', 'slopcheck', 'axion-website'];
const BOT_LOGINS = new Set(['claude', 'copilot', 'dependabot[bot]', 'coderabbitai[bot]', 'github-actions[bot]']);
const FEED_CAP = 50;

function isExternal(login) {
  return login !== 'finneh4249' && !BOT_LOGINS.has(login.toLowerCase()) && !login.endsWith('[bot]');
}

async function api(path) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'axion-website social-proof updater',
  };
  // GITHUB_TOKEN is supplied by the scheduled workflow; local runs without it
  // use the unauthenticated rate limit (plenty for five repositories).
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) throw new Error(`${path} -> HTTP ${response.status}`);
  return response.json();
}

const repositories = [];
const allMerges = [];
const contributorsByLogin = new Map();

for (const name of REPOSITORIES) {
  const repo = await api(`/repos/${OWNER}/${name}`);
  // Authenticated callers can see draft releases; never publish an
  // unpublished tag in the snapshot. Paginate until a published release is
  // found or the list is exhausted.
  let latest = null;
  for (let page = 1; !latest; page += 1) {
    const releases = await api(`/repos/${OWNER}/${name}/releases?per_page=5&page=${page}`);
    if (!releases.length) break;
    latest = releases.find((r) => !r.draft) ?? null;
  }

  let mergedExternal = 0;
  // Paginate until exhausted so totals stay exact at any repository size;
  // only the recentMerges feed is capped for display.
  for (let page = 1; ; page += 1) {
    const pulls = await api(
      `/repos/${OWNER}/${name}/pulls?state=all&sort=created&direction=desc&per_page=100&page=${page}`,
    );
    if (!pulls.length) break;
    for (const pr of pulls) {
      if (!pr.merged_at || !isExternal(pr.user.login)) continue;
      mergedExternal += 1;
      allMerges.push({
        repository: name,
        number: pr.number,
        title: pr.title,
        author: pr.user.login,
        authorUrl: pr.user.html_url,
        avatarUrl: pr.user.avatar_url,
        url: pr.html_url,
        mergedAt: pr.merged_at,
      });
      const entry = contributorsByLogin.get(pr.user.login) ?? {
        login: pr.user.login,
        url: pr.user.html_url,
        avatarUrl: pr.user.avatar_url,
        merges: 0,
        repositories: [],
        latestMergedAt: pr.merged_at,
      };
      entry.merges += 1;
      if (!entry.repositories.includes(name)) entry.repositories.push(name);
      if (pr.merged_at > entry.latestMergedAt) entry.latestMergedAt = pr.merged_at;
      contributorsByLogin.set(pr.user.login, entry);
    }
  }

  repositories.push({
    name,
    url: repo.html_url,
    description: repo.description ?? '',
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    latestRelease: latest
      ? { tag: latest.tag_name, publishedAt: latest.published_at, url: latest.html_url }
      : null,
    externalMergedPrs: mergedExternal,
  });
}

allMerges.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
const contributors = [...contributorsByLogin.values()].sort(
  (a, b) => b.latestMergedAt.localeCompare(a.latestMergedAt),
);

const data = {
  generatedAt: new Date().toISOString(),
  source:
    'GitHub API (api.github.com), Axion-originated repositories; external = merged-PR author excluding finneh4249 and bot accounts',
  totals: {
    externalMergedPrs: allMerges.length,
    externalContributors: contributors.length,
    repositoriesWithExternalMerges: repositories.filter((r) => r.externalMergedPrs > 0).length,
    stars: repositories.reduce((sum, r) => sum + r.stars, 0),
    forks: repositories.reduce((sum, r) => sum + r.forks, 0),
  },
  repositories,
  contributors,
  recentMerges: allMerges.slice(0, FEED_CAP),
};

const target = new URL('../src/data/social-proof.json', import.meta.url);

// If nothing substantive changed, keep the existing file (and its
// generatedAt) untouched so scheduled runs do not churn pull requests
// over a timestamp alone.
try {
  const { readFile } = await import('node:fs/promises');
  const existing = JSON.parse(await readFile(target, 'utf8'));
  const substantive = ({ generatedAt, ...rest }) => rest;
  if (JSON.stringify(substantive(existing)) === JSON.stringify(substantive(data))) {
    console.log('Social proof data unchanged; existing file kept.');
    process.exit(0);
  }
} catch {
  // No existing file or unreadable JSON: fall through and write fresh data.
}

await writeFile(target, `${JSON.stringify(data, null, 2)}\n`);
console.log(
  `Wrote ${target.pathname}: ${data.totals.externalMergedPrs} external merges by ${data.totals.externalContributors} contributors`,
);
