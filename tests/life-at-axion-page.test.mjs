import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/life-at-axion.astro', import.meta.url), 'utf8');
const data = readFileSync(new URL('../src/data/life-at-axion.ts', import.meta.url), 'utf8');
const siteData = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const hero = readFileSync(new URL('../src/components/interactive/AxionHeroStage.tsx', import.meta.url), 'utf8');

test('/life-at-axion is prerendered with CollectionPage and CreativeWorkSeries schema', () => {
  assert.ok(page.includes('export const prerender = true'));
  assert.ok(page.includes("'@type': 'CollectionPage'"));
  assert.ok(page.includes("'@type': 'CreativeWorkSeries'"));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
});

test('Life at Axion data defines all seven canonical characters and keeps unfinished episodes empty', () => {
  for (const id of ['ethan', 'stallard', 'builder', 'editorial', 'intel', 'strategist', 'ops']) {
    assert.ok(data.includes(`id: '${id}'`), `missing canonical character ${id}`);
  }
  assert.ok(data.includes('export const studioEpisodes: StudioEpisode[] = [];'));
  assert.ok(!/kokoro/i.test(page + data), 'temporary audio tooling must not appear in public pages or data');
  assert.ok(!data.includes('\u2014'), 'no em dashes in studio data');
  assert.ok(!page.includes('\u2014'), 'no em dashes on life-at-axion page');
});

test('Navigation and homepage integrate Life at Axion without disturbing primary commercial journey', () => {
  assert.ok(siteData.includes("href: '/life-at-axion'"));
  assert.ok(siteData.includes("'/life-at-axion'"));
  assert.ok(home.includes('<StudioBand'));
  assert.ok(home.includes('id="life-at-axion-heading"'));
  assert.ok(home.includes('studioScenes.engineeringEthan'));
  assert.ok(home.includes('studioScenes.assureStallard'));
  assert.ok(hero.includes('heroScene.srcsetWebp'));
  assert.ok(hero.includes('fetchPriority="high"'));
});
