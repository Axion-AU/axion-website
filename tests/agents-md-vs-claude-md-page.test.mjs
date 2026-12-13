import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/agents-md-vs-claude-md.astro', import.meta.url),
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

test('agents-md-vs-claude-md page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: fileFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('fileFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agents-md-vs-claude-md'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agents-md-vs-claude-md-faq-heading"'));
  assert.ok(page.includes('groupRows.map((row) => ('));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  // Listed from the research hub, beside the parent census.
  assert.ok(researchIndex.includes('/research/agents-md-vs-claude-md'));
});

test('file-group answers stay grounded in the published census cells', () => {
  // Group sizes, computed from the published CSV agent_files field.
  assert.ok(page.includes('AGENTS.md only 47'));
  assert.ok(page.includes('CLAUDE.md only 13'));
  assert.ok(page.includes('both files 42'));
  assert.ok(page.includes('neither file 98'));
  assert.ok(page.includes('102 of 200'));
  // Both CI + root test directory, per group.
  assert.ok(page.includes('54% (7 of 13)'));
  assert.ok(page.includes('50% (21 of 42)'));
  assert.ok(page.includes('36% (17 of 47)'));
  assert.ok(page.includes('22% (22 of 98)'));
  // CI presence and hygiene means.
  assert.ok(page.includes('98% (41 of 42)'));
  assert.ok(page.includes('7.4 of 9'));
  assert.ok(page.includes('5.6 of 9'));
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
