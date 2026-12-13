import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/ai-crawler-census.astro', import.meta.url),
  'utf8',
);
const researchIndex = readFileSync(
  new URL('../src/pages/research/index.astro', import.meta.url),
  'utf8',
);
const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
const dataset = readFileSync(
  new URL('../public/research/ai-crawler-census-2026.csv', import.meta.url),
  'utf8',
);

test('ai-crawler-census page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: censusFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('censusFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/ai-crawler-census'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="ai-crawler-faq-heading"'));
  assert.ok(page.includes('dashboardRows.map((row) => ('));
  assert.ok(page.includes('weeklyRows.map((row) => ('));
  assert.ok(page.includes('namedBotRows.map((row) => ('));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(researchIndex.includes('/research/ai-crawler-census'));
  assert.ok(llms.includes('/research/ai-crawler-census'));
});

test('census answers stay grounded in the published absolutes, periods and limits', () => {
  // Dashboard snapshot absolutes.
  assert.ok(page.includes('1,107'));
  assert.ok(page.includes('888'));
  assert.ok(page.includes('770'));
  assert.ok(page.includes('219'));
  // Per-operator allowed counts.
  assert.ok(page.includes('356'));
  assert.ok(page.includes('163'));
  assert.ok(page.includes('121'));
  // Small-base discipline: the percentage is shown with its base count.
  assert.ok(page.includes('request becoming 113'));
  assert.ok(dataset.includes('derived') || dataset.includes('Derived'));
  // Weekly SQL series on Monday-Sunday weeks (corrected edition).
  assert.ok(page.includes('Monday-Sunday'));
  assert.ok(page.includes('16-22 Nov 2026'));
  assert.ok(page.includes('no rows returned'));
  assert.ok(page.includes('55'));
  assert.ok(page.includes('138'));
  assert.ok(page.includes('654'));
  assert.ok(page.includes('640'));
  assert.ok(page.includes('254'));
  assert.ok(dataset.includes('2026-11-30 to 2026-12-06'));
  // Edition #2: complete week of 7 December 2026 (absolutes, no bare percentages).
  assert.ok(page.includes('7-13 Dec 2026'));
  assert.ok(page.includes('2,407'));
  assert.ok(page.includes('438'));
  assert.ok(page.includes('459'));
  assert.ok(page.includes('3,734'));
  assert.ok(page.includes('102 rows'));
  assert.ok(dataset.includes('2026-12-07 to 2026-12-13'));
  assert.ok(dataset.includes('dashboard_reported_pct_change'));
  // Unsuccessful investigation: statuses, attribution, favicon fix.
  assert.ok(page.includes('499'));
  assert.ok(page.includes('Cloudflare-AI-Search-External'));
  assert.ok(page.includes('/favicon-32.png'));
  // No causation claim; fetch vs recommendation kept separate.
  assert.ok(page.includes('cannot separate these'));
  assert.ok(page.includes('measured separately'));
  assert.ok(page.includes('not independent measurements'));
  // No internal identifiers in public copy.
  assert.ok(!page.includes('6eb655c'));
  assert.ok(!page.includes('pre-registered'));
  assert.ok(!page.includes('pre-register'));
  // Dataset links and method present.
  assert.ok(page.includes('/research/ai-crawler-census-2026.csv'));
  assert.ok(page.includes('/research/ai-crawler-census-2026.json'));
  assert.ok(dataset.includes('events.httpRequests') || dataset.includes('Analytics SQL'));
});
