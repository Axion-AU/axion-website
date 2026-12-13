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

test('census answers stay grounded in the published absolutes and limits', () => {
  // Dashboard snapshot absolutes.
  assert.ok(page.includes('1,107'));
  assert.ok(page.includes('888'));
  assert.ok(page.includes('770'));
  assert.ok(page.includes('219'));
  // Per-operator allowed counts.
  assert.ok(page.includes('356'));
  assert.ok(page.includes('163'));
  assert.ok(page.includes('121'));
  // Small-base discipline: percentage on a base of one is called out.
  assert.ok(page.includes('request becoming 113'));
  assert.ok(dataset.includes('derived') || dataset.includes('Derived'));
  // Weekly SQL series.
  assert.ok(page.includes('31'));
  assert.ok(page.includes('127'));
  assert.ok(page.includes('404'));
  assert.ok(page.includes('2,056'));
  // Unsuccessful investigation: 499s attributed, favicon fix, live UA probes.
  assert.ok(page.includes('499'));
  assert.ok(page.includes('Cloudflare-AI-Search-External'));
  assert.ok(page.includes('/favicon-32.png'));
  // No causation claim; arrivals are not citations.
  assert.ok(page.includes('preceded the growth'));
  assert.ok(page.includes('not a citation'));
  // Dataset links and method present.
  assert.ok(page.includes('/research/ai-crawler-census-2026.csv'));
  assert.ok(page.includes('/research/ai-crawler-census-2026.json'));
  assert.ok(dataset.includes('events.httpRequests') || dataset.includes('Analytics SQL'));
});
