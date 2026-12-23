import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const index = readFileSync(new URL('../src/pages/writing/index.astro', import.meta.url), 'utf8');
const article = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');
const lib = readFileSync(new URL('../src/lib/emdash-writing.ts', import.meta.url), 'utf8');
const publicLib = readFileSync(new URL('../src/lib/emdash-public-writing.ts', import.meta.url), 'utf8');
const model = readFileSync(new URL('../src/lib/writing-view-model.ts', import.meta.url), 'utf8');
const cards = readFileSync(new URL('../src/components/writing/LatestWritingCards.astro', import.meta.url), 'utf8');

test('Homepage is prerendered and defers only the three latest published cards', () => {
  assert.ok(home.includes('export const prerender = true'));
  assert.ok(!home.includes('listWritingPosts('), 'homepage document must not query CMS');
  assert.ok(home.includes('<LatestWritingCards server:defer>'));
  assert.ok(home.includes('slot="fallback"'));
  assert.ok(cards.includes('listPublicWritingPosts({ limit: 3 })'));
  assert.ok(!cards.includes('getEmDashCollection'), 'public cards must never use editor query context');
  assert.ok(home.includes('id="latest-writing-heading"'));
  assert.ok(home.includes('href="/writing"'));
  assert.ok(!/>\s*(Hero|Hub|Help)\s*</.test(home + cards));
});

test('Writing index leads with a featured article and filters live posts progressively, with no chip nav', () => {
  assert.ok(index.includes("'@type': 'ItemList'"), 'ItemList JSON-LD must cover all posts');
  assert.ok(index.includes("posts.find((post) => post.category === 'Research')"), 'featured lead must prefer research from live posts');
  assert.ok(index.includes('const gridPosts = posts.filter((post) => post.slug !== featured?.slug)'), 'grid posts must exclude the featured lead');
  assert.ok(index.includes('new Set(gridPosts.map((post) => post.category))'), 'topic filter must be built from the posts in the grid');
  assert.ok(index.includes('{gridPosts.map((post) => ('), 'non-featured posts must render in the grid without duplicating the lead');
  assert.ok(index.includes('data-writing-controls hidden'), 'filters must be progressive enhancement, hidden until the script is ready');
  assert.ok(!index.includes('aria-label="Article categories"'), 'no anchor-chip nav system (KISS)');
  assert.ok(!/>\s*(Hero|Hub|Help)\s*</.test(index), 'writing index must not render internal tier labels');
});

test('Article template cross-links related posts and an objective-driven CTA', () => {
  assert.ok(article.includes('listWritingPosts({ limit: 12 })'), 'article must fetch a bounded recent set for related posts, not the full corpus');
  assert.ok(article.includes('id="related-reading-heading"'), 'missing Related reading section');
  assert.ok(article.includes('post?.commercialObjective'), 'CTA must be driven by the internal objective field');
  assert.ok(article.includes("objectiveKey !== 'none'"), 'none/unset objective must render no commercial block');
  assert.ok(article.includes("label: 'Book a second opinion (A$690 ex GST)'"), 'second-opinion objective uses the published price');
  assert.ok(article.includes("label: 'Prototype Rescue Sprint (A$2,490 ex GST)'"), 'prototype-rescue objective uses the published price');
  assert.ok(article.includes('href: \'/assess#second-opinion\''), 'second opinion link must use the assess anchor');
  assert.ok(article.includes('href="/writing"'), 'All articles link must remain');
  assert.ok(!article.includes('On-call Engineering'), 'generic always-on commercial row must be gone');
  assert.ok(!article.includes('commercialByCategory'), 'CTA must not be mapped by public category');
  assert.ok(!/>\s*(Hero|Hub|Help)\s*</.test(article), 'article page must not render internal tier labels');
});

test('Writing lib only caps explicitly bounded listing callers', () => {
  assert.ok(lib.includes('listWritingPosts(options?: { limit?: number })'));
  assert.ok(lib.includes('collectCursorPages'));
  assert.ok(publicLib.includes("limit === undefined ? '' : ' LIMIT ?'"));
  assert.ok(!lib.includes('options?.limit ?? 100'));
});

test('Writing lib surfaces the optional internal commercial objective defensively', () => {
  assert.ok(model.includes('commercialObjective?: string'), 'view model must carry the optional objective');
  assert.ok(model.includes('data.commercial_objective'), 'mapping must read the EmDash field when present');
});
