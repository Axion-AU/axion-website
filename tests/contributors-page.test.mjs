import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/contributors.astro', import.meta.url);
const dataPath = new URL('../src/data/social-proof.json', import.meta.url);
const htmlPath = new URL('../dist/client/contributors.html', import.meta.url);

test('Contributors source carries WebPage schema, evidence links and honest limits', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.ok(source.includes('Engineers outside Axion have improved our tools. You can read their work.'));
  assert.ok(source.includes("['@type': 'WebPage']") || source.includes("'@type': 'WebPage'"));
  assert.ok(source.includes("/contributors'"), 'breadcrumb self-link missing');
  assert.ok(source.includes('OpenSourceActivity variant="full"'));
  const flat = source.replace(/\s+/g, ' ');
  assert.ok(flat.includes('Star and fork counts are not presented as evidence of use'));
  assert.ok(flat.includes('a merged contribution is not a commercial relationship'));
  assert.ok(source.includes('Run the free SlopCheck scan'));
});

test('Social proof data is internally consistent', async () => {
  const data = JSON.parse(await readFile(dataPath, 'utf8'));
  assert.equal(data.totals.externalMergedPrs, data.recentMerges.length);
  const authors = new Set(data.recentMerges.map((m) => m.author));
  assert.equal(data.totals.externalContributors, authors.size);
  assert.ok(!authors.has('finneh4249'), 'owner account must not count as external');
  const reposWithMerges = new Set(data.recentMerges.map((m) => m.repository));
  assert.equal(data.totals.repositoriesWithExternalMerges, reposWithMerges.size);
  for (const merge of data.recentMerges) {
    assert.ok(merge.url.startsWith('https://github.com/Axion-AU/'), `unverifiable merge link: ${merge.url}`);
    assert.ok(merge.mergedAt, 'merge must carry a timestamp');
  }
});

test('Built contributors page renders the generated merges with links', async (t) => {
  let html;
  try {
    html = await readFile(htmlPath, 'utf8');
  } catch {
    t.skip('dist not built');
    return;
  }
  const data = JSON.parse(await readFile(dataPath, 'utf8'));
  assert.match(html, /<title>[^<]*Contributors and open source/);
  for (const merge of data.recentMerges) {
    assert.ok(html.includes(`@${merge.author}`), `missing contributor ${merge.author}`);
    assert.ok(html.includes(merge.url), `missing merge link ${merge.url}`);
  }
  assert.ok(html.includes('merged external contributions'));
});
