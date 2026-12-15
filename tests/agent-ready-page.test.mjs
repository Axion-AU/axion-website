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
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(page.includes('id="agent-census-faq-heading"'));
});

test('Agent-ready FAQ answers stay grounded in the published census, method and limits', () => {
  assert.ok(page.includes('200'));
  assert.ok(page.includes('102'));
  assert.ok(page.includes('89'));
  assert.ok(page.includes('55'));
  assert.ok(page.includes('44% against 22%'));
  assert.ok(page.includes('7.15'));
  assert.ok(page.includes('5.62'));
  assert.ok(page.includes('4,300'));
  assert.ok(page.includes('cannot show causation') || page.includes('not causation'));
  assert.ok(page.includes('CSV') && page.includes('JSON'));
  assert.ok(page.includes('agent-ready-repositories-analysis.py'));
  assert.ok(!page.includes('A$'), 'no price invented for census');
});
