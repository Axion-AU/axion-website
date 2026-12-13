import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/agent-ready-repositories-by-stars.astro', import.meta.url),
  'utf8',
);
const researchIndex = readFileSync(
  new URL('../src/pages/research/index.astro', import.meta.url),
  'utf8',
);

test('agent-ready-by-stars page carries FAQPage + Dataset + Article schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'Article'"), 'missing Article schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: starFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('starFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agent-ready-repositories-by-stars'));
  assert.ok(page.includes('jsonLd={[articleJsonLd, datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agent-ready-stars-faq-heading"'));
  assert.ok(page.includes('languageRows.map((row) => ('));
  assert.ok(page.includes('halfRows.map((row) => ('));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(researchIndex.includes('/research/agent-ready-repositories-by-stars'));
});

test('star-half answers stay grounded in the published census cells', () => {
  assert.ok(page.includes('55 of 100'));
  assert.ok(page.includes('47 of 100'));
  assert.ok(page.includes('13 of 25'));
  assert.ok(page.includes('11 of 25'));
  assert.ok(page.includes('8 of 25'));
  assert.ok(page.includes('7.2'));
  assert.ok(page.includes('7.0'));
  assert.ok(page.includes('/research/agent-ready-repositories-2026.csv'));
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
