import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/mergegate-merge-protections.astro', import.meta.url),
  'utf8',
);

test('Merge-gate research page carries FAQPage schema alongside Article and Dataset', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'Dataset'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes("'/research/mergegate-merge-protections'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(page.includes('id="mergegate-research-faq-heading"'));
});

test('Merge-gate research FAQ answers stay grounded in the published census, method and limits', () => {
  assert.ok(page.includes('100 most-starred active GitHub repositories'));
  assert.ok(page.includes('1,605'));
  assert.ok(page.includes('578'));
  assert.ok(page.includes('50 of 77') && page.includes('65%'));
  assert.ok(page.includes('46 of 77') && page.includes('60%'));
  assert.ok(page.includes('42 of 77') && page.includes('55%'));
  assert.ok(page.includes('33 of those 91 checks (36%)'));
  assert.ok(page.includes('27 of the 100 projects'));
  assert.ok(page.includes('not proof'));
  assert.ok(!page.includes('confidence interval'));
  assert.ok(!page.includes('A$'), 'no price invented for study');
});
