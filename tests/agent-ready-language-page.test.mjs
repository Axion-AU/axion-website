import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/agent-ready-repositories-by-language.astro', import.meta.url),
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

test('agent-ready by-language page carries FAQPage + Dataset + Article schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'Article'"), 'missing Article schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: languageFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('languageFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agent-ready-repositories-by-language'));
  assert.ok(page.includes('jsonLd={[articleJsonLd, datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agent-ready-language-faq-heading"'));
  assert.ok(page.includes('languageRows.map((row) => ('));
  assert.ok(page.includes('agentFileRows.map((row) => ('));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(researchIndex.includes('/research/agent-ready-repositories-by-language'));
});

test('by-language answers stay grounded in the published census cells', () => {
  assert.ok(page.includes('31 of 50'));
  assert.ok(page.includes('29 of 50'));
  assert.ok(page.includes('24 of 50'));
  assert.ok(page.includes('18 of 50'));
  assert.ok(page.includes('42% (13 of 31)'));
  assert.ok(page.includes('48% (14 of 29)'));
  assert.ok(page.includes('19% (6 of 32)'));
  assert.ok(page.includes('95% (20 of 21)'));
  assert.ok(page.includes('7.3 of 9'));
  assert.ok(page.includes('4.7 of 9'));
  assert.ok(parent.includes('89'));
  assert.ok(page.includes('89'));
  assert.ok(page.includes('55'));
  assert.ok(page.includes('/research/agent-ready-repositories-2026.csv'));
  assert.ok(page.includes('2,512') && page.includes('4,998'));
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
