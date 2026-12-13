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

test('agents-md-vs-claude-md page carries FAQPage + Dataset + Article schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'Article'"), 'missing Article schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: fileFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('fileFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/agents-md-vs-claude-md'));
  assert.ok(page.includes('jsonLd={[articleJsonLd, datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="agents-md-vs-claude-md-faq-heading"'));
  assert.ok(page.includes('groupRows.map((row) => ('));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(researchIndex.includes('/research/agents-md-vs-claude-md'));
});

test('file-group answers stay grounded in the published census cells', () => {
  assert.ok(page.includes("group: 'AGENTS.md only', repos: 47"));
  assert.ok(page.includes("group: 'CLAUDE.md only', repos: 13"));
  assert.ok(page.includes("group: 'Both files', repos: 42"));
  assert.ok(page.includes("group: 'Neither file', repos: 98"));
  assert.ok(page.includes('54% (7 of 13)'));
  assert.ok(page.includes('50% (21 of 42)'));
  assert.ok(page.includes('36% (17 of 47)'));
  assert.ok(page.includes('22% (22 of 98)'));
  assert.ok(page.includes('98% (41 of 42)'));
  assert.ok(page.includes('7.4 of 9'));
  assert.ok(page.includes('5.6 of 9'));
  assert.ok(parent.includes('89'));
  assert.ok(page.includes('89'));
  assert.ok(page.includes('55'));
  assert.ok(page.includes('/research/agent-ready-repositories-2026.csv'));
  assert.ok(page.includes('2,512') && page.includes('4,998'));
  assert.ok(!page.includes('A$'), 'no price may be invented for this dataset page');
});
