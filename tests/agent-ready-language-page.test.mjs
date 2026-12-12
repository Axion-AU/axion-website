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

test('agent-ready by-language page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: languageFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('languageFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agent-ready-repositories-by-language'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agent-ready-language-faq-heading"'));
  assert.ok(page.includes('languageRows.map((row) => ('));
  assert.ok(page.includes('agentFileRows.map((row) => ('));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  // Listed from the research hub, beside the parent census.
  assert.ok(researchIndex.includes('/research/agent-ready-repositories-by-language'));
});

test('by-language answers stay grounded in the published census cells', () => {
  // Adoption shares, computed from the published CSV (50 per language).
  assert.ok(page.includes('31 of 50'));
  assert.ok(page.includes('29 of 50'));
  assert.ok(page.includes('24 of 50'));
  assert.ok(page.includes('18 of 50'));
  assert.ok(page.includes('102 of 200'));
  // Both CI + root test directory, per subgroup.
  assert.ok(page.includes('42% (13 of 31)'));
  assert.ok(page.includes('48% (14 of 29)'));
  assert.ok(page.includes('19% (6 of 32)'));
  // Rust CI exception and hygiene bands.
  assert.ok(page.includes('95% (20 of 21)'));
  assert.ok(page.includes('7.3 of 9'));
  assert.ok(page.includes('4.7 of 9'));
  // File occurrence counts sum to the parent census totals (89 / 55).
  assert.ok(parent.includes('in 89'));
  assert.ok(page.includes('AGENTS.md appears in 89'));
  assert.ok(page.includes('CLAUDE.md in 55'));
  // Method links back to the published dataset, and limits are stated.
  assert.ok(page.includes('/research/agent-ready-repositories-2026.csv'));
  assert.ok(page.includes('Correlation is not causation'));
  assert.ok(page.includes('2,512 to 4,998 stars'));
  // No price is published for this research breakdown — none may be invented.
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
