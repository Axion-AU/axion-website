import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/agent-ready-repositories.astro', import.meta.url),
  'utf8',
);

test('Agent-ready census page carries FAQPage schema alongside Article and Dataset', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'Dataset'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes("'/research/agent-ready-repositories'"));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Agent-ready FAQ answers stay grounded in the published census, method and limits', () => {
  assert.ok(page.includes('200 new, popular public GitHub repositories'));
  assert.ok(page.includes('102 of the 200 repositories ship one'));
  assert.ok(page.includes('AGENTS.md appears in 89 and CLAUDE.md in 55, with overlap'));
  assert.ok(page.includes('44% against 22%'));
  assert.ok(page.includes('7.2 against 5.6 of nine basic maintenance signals'));
  assert.ok(page.includes('about 4,300 stars'));
  assert.ok(page.includes('does not prove that briefing an agent causes better maintenance'));
  assert.ok(page.includes('Correlation is not causation'));
  assert.ok(page.includes('smaller than roughly 10 percentage points should be treated as suggestive'));
  assert.ok(page.includes('we measured visible maintenance structure, not code quality'));
  assert.ok(page.includes('published on this page as CSV and JSON alongside the Python analysis script'));
  assert.ok(page.includes('Use it, check it and cite it'));
  assert.ok(page.includes('repeat the census each quarter with the same method'));
  assert.ok(page.includes('how to build it, how to run the tests, and what must never change without review'));
  assert.ok(page.includes('id="agent-census-faq-heading"'));
});
