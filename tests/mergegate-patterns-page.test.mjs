import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/mergegate-patterns.astro', import.meta.url),
  'utf8',
);
const parent = readFileSync(
  new URL('../src/pages/research/mergegate-merge-protections.astro', import.meta.url),
  'utf8',
);
const researchIndex = readFileSync(
  new URL('../src/pages/research/index.astro', import.meta.url),
  'utf8',
);

test('mergegate-patterns page carries FAQPage + Dataset + Article schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'Article'"), 'missing Article schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: patternFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('patternFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/mergegate-patterns'));
  assert.ok(page.includes('jsonLd={[articleJsonLd, datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="mergegate-patterns-faq-heading"'));
  assert.ok(page.includes('patternRows.map((row) => ('));
  assert.ok(page.includes('stackRows.map((row) => ('));
  assert.ok(page.includes('visibleRows.map((row) => ('));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(researchIndex.includes('/research/mergegate-patterns'));
});

test('pattern answers stay grounded in the published dataset cells', () => {
  assert.ok(page.includes('50 of 77'));
  assert.ok(page.includes('46 of 77'));
  assert.ok(page.includes('42 of 77'));
  assert.ok(page.includes('19 of 77'));
  assert.ok(page.includes('40 of 77'));
  assert.ok(page.includes('25 of 77'));
  assert.ok(page.includes('9 of 77'));
  assert.ok(page.includes('1 of 77'));
  assert.ok(page.includes('21 of 25'));
  assert.ok(page.includes('18 of 25'));
  assert.ok(page.includes('11 of 25'));
  assert.ok(parent.includes('33 of those 91 checks (36%)'));
  assert.ok(!page.includes('confidence interval'), 'no unjustified confidence interval on selected sample');
  assert.ok(page.includes('/research/mergegate-merge-protections/dataset.csv'));
  assert.ok(page.includes('findings.json'));
  assert.ok(page.includes('classic branch protection'));
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
