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

test('mergegate-patterns page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: patternFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('patternFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/mergegate-patterns'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="mergegate-patterns-faq-heading"'));
  assert.ok(page.includes('patternRows.map((row) => ('));
  assert.ok(page.includes('stackRows.map((row) => ('));
  assert.ok(page.includes('visibleRows.map((row) => ('));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  // Listed from the research hub, beside the parent report.
  assert.ok(researchIndex.includes('/research/mergegate-patterns'));
});

test('pattern answers stay grounded in the published dataset cells', () => {
  // Prevalence across the 77 pull-request-workflow projects (dataset.csv).
  assert.ok(page.includes('50 of 77'));
  assert.ok(page.includes('46 of 77'));
  assert.ok(page.includes('42 of 77'));
  assert.ok(page.includes('19 of 77'));
  assert.ok(page.includes('40 of 77'));
  assert.ok(page.includes('25 of 77'));
  assert.ok(page.includes('9 of 77'));
  assert.ok(page.includes('1 of 77'));
  // Stacking of the four risky patterns.
  assert.ok(page.includes('12 of 77'));
  assert.ok(page.includes('47 of 77 (61%)'));
  assert.ok(page.includes('31 of 77 (40%)'));
  assert.ok(page.includes('37 of 77 (48%)'));
  assert.ok(page.includes('34 of 77 (44%)'));
  // Visible-required subset (25 projects).
  assert.ok(page.includes('21 of 25'));
  assert.ok(page.includes('19 of 25'));
  assert.ok(page.includes('18 of 25'));
  assert.ok(page.includes('11 of 25'));
  assert.ok(page.includes('18 of these 25'));
  // Tier B flagged checks from the parent report / findings.json.
  assert.ok(page.includes('33 of 91 (36%)'));
  assert.ok(page.includes('16 of the 27'));
  assert.ok(parent.includes('33 of those 91 checks (36%)'));
  // Path-filtered confidence interval as published on the parent page.
  assert.ok(page.includes('54% to 75%'));
  assert.ok(parent.includes('54% to 75%'));
  // Method links back to the published dataset, and limits are stated.
  assert.ok(page.includes('/research/mergegate-merge-protections/dataset.csv'));
  assert.ok(page.includes('findings.json'));
  assert.ok(page.includes('classic branch protection'));
  assert.ok(page.includes('not proof'));
  // No price is published for this dataset breakdown — none may be invented.
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
