import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/life-at-axion.astro', import.meta.url), 'utf8');
const episodesComp = readFileSync(
  new URL('../src/components/studio/LifeAtAxionEpisodes.astro', import.meta.url),
  'utf8',
);
const mediaShelf = readFileSync(
  new URL('../src/components/studio/LifeAtAxionMediaShelf.astro', import.meta.url),
  'utf8',
);
const studioBand = readFileSync(
  new URL('../src/components/studio/StudioBand.astro', import.meta.url),
  'utf8',
);
const data = readFileSync(new URL('../src/data/life-at-axion.ts', import.meta.url), 'utf8');
const siteData = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
const about = readFileSync(new URL('../src/pages/about.astro', import.meta.url), 'utf8');
const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const hero = readFileSync(new URL('../src/components/interactive/AxionHeroStage.tsx', import.meta.url), 'utf8');

test('/life-at-axion is prerendered as animated workplace comedy with structured schema', () => {
  assert.ok(page.includes('export const prerender = true'));
  assert.ok(page.includes('title="Life at Axion | An Animated Workplace Comedy"'));
  assert.ok(page.includes('Inspired by real events. Not necessarily accurate depictions of them.'));
  assert.ok(page.includes("'@type': 'CollectionPage'"));
  assert.ok(page.includes("'@type': 'CreativeWorkSeries'"));
  assert.ok(page.includes("genre: 'Animated workplace comedy'"));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(!page.includes('slot="meta"'), 'hero should avoid unnecessary eyebrow/kicker labels');
  const episodesIdx = page.indexOf('<LifeAtAxionEpisodes');
  const castIdx = page.indexOf('<CharacterCastGrid');
  const mediaShelfIdx = page.indexOf('<LifeAtAxionMediaShelf');
  assert.ok(episodesIdx >= 0, 'LifeAtAxionEpisodes must be rendered');
  assert.ok(castIdx >= 0, 'CharacterCastGrid must be rendered');
  assert.ok(mediaShelfIdx >= 0, 'LifeAtAxionMediaShelf must be rendered');
  assert.ok(episodesIdx < castIdx, 'episodes should precede cast');
  assert.ok(castIdx < mediaShelfIdx, 'cast should precede universe and BTS');
});

test('Life at Axion keeps Night Shift out of public brand copy and avoids hardcoded cast counts', () => {
  const publicCopy = [page, episodesComp, mediaShelf, studioBand, about, siteData, llms].join('\n');
  assert.ok(!/Night Shift/i.test(publicCopy), 'Night Shift must not be treated as the public brand identity');
  assert.ok(!/7 characters|All seven characters|all seven members|seven-character/i.test(publicCopy + data), 'cast count must not be hardcoded');
  assert.ok(!/kokoro|temporary audio|unfinished renders|caption checks/i.test(publicCopy), 'internal production gates must stay out of public copy');
  assert.ok(!publicCopy.includes('\u2014'), 'no em dashes in public Life at Axion copy');
  assert.ok(!data.includes('\u2014'), 'no em dashes in studio data');
});

test('Life at Axion data stages Commercial separately until artwork exists and keeps episodes empty', () => {
  for (const id of ['ethan', 'stallard', 'builder', 'editorial', 'intel', 'strategist', 'ops']) {
    assert.ok(data.includes(`id: '${id}'`), `missing core character ${id}`);
  }
  const upcomingIdx = data.indexOf('export const upcomingStudioCharacters');
  assert.ok(upcomingIdx > 0, 'upcomingStudioCharacters array must exist');
  assert.ok(!data.slice(0, upcomingIdx).includes("id: 'commercial'"), 'Commercial must not appear in published studioCharacters yet');
  assert.ok(data.slice(upcomingIdx).includes("id: 'commercial'"), 'Commercial must be staged in upcomingStudioCharacters');
  assert.ok(data.includes('export const studioEpisodes: StudioEpisode[] = [];'));
});

test('Navigation and homepage integrate Life at Axion without disturbing primary commercial journey', () => {
  assert.ok(siteData.includes("href: '/life-at-axion'"));
  assert.ok(home.includes('<StudioBand'));
  assert.ok(home.includes('id="life-at-axion-heading"'));
  assert.ok(home.includes('studioScenes.engineeringEthan'));
  assert.ok(home.includes('studioScenes.assureStallard'));
  assert.ok(hero.includes('heroScene.srcsetWebp'));
  assert.ok(hero.includes('fetchPriority="high"'));
});
