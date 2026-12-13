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

import { writeFile } from 'node:fs/promises';

const OWNER = 'Axion-AU';
const REPOSITORIES = ['quarantinecheck', 'bundlebound', 'slopcheck-action', 'slopcheck', 'axion-website'];
const BOT_LOGINS = new Set(['claude', 'copilot', 'dependabot[bot]', 'coderabbitai[bot]', 'github-actions[bot]']);

function isExternal(login) {
  return login !== 'finneh4249' && !BOT_LOGINS.has(login.toLowerCase()) && !login.endsWith('[bot]');
}

async function api(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'axion-website social-proof updater' },
  });
  if (!response.ok) throw new Error(`${path} -> HTTP ${response.status}`);
  return response.json();
}

const repositories = [];
const recentMerges = [];
const externalContributors = new Set();

for (const name of REPOSITORIES) {
  const repo = await api(`/repos/${OWNER}/${name}`);
  const releases = await api(`/repos/${OWNER}/${name}/releases?per_page=5`);
  const latest = releases[0] ?? null;

  let mergedExternal = 0;
  for (let page = 1; page <= 2; page += 1) {
    const pulls = await api(`/repos/${OWNER}/${name}/pulls?state=all&sort=created&direction=desc&per_page=100&page=${page}`);
    if (!pulls.length) break;
    for (const pr of pulls) {
      if (!pr.merged_at || !isExternal(pr.user.login)) continue;
      mergedExternal += 1;
      externalContributors.add(pr.user.login);
      recentMerges.push({
        repository: name,
        number: pr.number,
        title: pr.title,
        author: pr.user.login,
        authorUrl: pr.user.html_url,
        url: pr.html_url,
        mergedAt: pr.merged_at,
      });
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

recentMerges.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));

const data = {
  generatedAt: new Date().toISOString(),
  source: 'GitHub API (api.github.com), Axion-originated repositories; external = merged-PR author excluding finneh4249 and bot accounts',
  totals: {
    externalMergedPrs: recentMerges.length,
    externalContributors: externalContributors.size,
    repositoriesWithExternalMerges: repositories.filter((r) => r.externalMergedPrs > 0).length,
    stars: repositories.reduce((sum, r) => sum + r.stars, 0),
    forks: repositories.reduce((sum, r) => sum + r.forks, 0),
  },
  repositories,
  recentMerges,
};

const target = new URL('../src/data/social-proof.json', import.meta.url);
await writeFile(target, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Wrote ${target.pathname}: ${data.totals.externalMergedPrs} external merges by ${data.totals.externalContributors} contributors`);
