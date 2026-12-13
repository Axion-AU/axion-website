import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/agent-ready-repositories-by-stars.astro', import.meta.url),
  'utf8',
);
const parent = readFileSync(
  new URL('../src/pages/research/agent-ready-repositories.astro', import.meta.url),
  'utf8',
);
const researchIndex = readFileSync(
  new URL('../src/pages/research/index.astro', import.meta.url),
  'utf8',
);

test('agent-ready-by-stars page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: starFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('starFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agent-ready-repositories-by-stars'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agent-ready-stars-faq-heading"'));
  assert.ok(page.includes('languageRows.map((row) => ('));
  assert.ok(page.includes('halfRows.map((row) => ('));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  // Listed from the research hub, beside the parent census.
  assert.ok(researchIndex.includes('/research/agent-ready-repositories-by-stars'));
});

test('star-half answers stay grounded in the published census cells', () => {
  // Pooled within-language star halves (100 repositories each).
  assert.ok(page.includes('55 of 100'));
  assert.ok(page.includes('47 of 100'));
  // Per-language cells (25 repositories each).
  assert.ok(page.includes('13 of 25'));
  assert.ok(page.includes('11 of 25'));
  assert.ok(page.includes('8 of 25'));
  assert.ok(page.includes('10 of 25'));
  assert.ok(page.includes('17 of 25'));
  assert.ok(page.includes('14 of 25'));
  // Star ranges at sampling, including the language-offset fact used for the method.
  assert.ok(page.includes('2,512'));
  assert.ok(page.includes('4,247'));
  assert.ok(parent.includes('2,512 and 4,998'));
  // CI + root-test-directory gap in both halves; pooled cross-check with the parent figure.
  assert.ok(page.includes('28 of 55'));
  assert.ok(page.includes('11 of 45'));
  assert.ok(page.includes('17 of 47'));
  assert.ok(page.includes('11 of 53'));
  assert.ok(page.includes('45 of 102'));
  assert.ok(page.includes('22 of 98'));
  assert.ok(parent.includes('44%'));
  // Method links back to the published dataset, and limits are stated.
  assert.ok(page.includes('/research/agent-ready-repositories-2026.csv'));
  assert.ok(page.includes('agent-ready-repositories-analysis.py'));
  assert.ok(page.includes('not causation'));
  // No price is published for this dataset breakdown — none may be invented.
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
