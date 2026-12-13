import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/ai-built-code-fault-index.astro', import.meta.url),
  'utf8',
);

test('AI fault index page carries FAQPage schema generated from the same entries as the visible FAQ', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faultFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('faultFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/ai-built-code-fault-index'));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="ai-fault-index-faq-heading"'));
  assert.ok(page.includes('faults.map((fault) => ('));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('AI fault index answers stay grounded in the published article facts', () => {
  assert.ok(page.includes('145 repositories'));
  assert.ok(page.includes('/writing/what-goes-wrong-in-ai-built-code'));
  assert.ok(page.includes('Rotating the key is the fix') || page.includes('rotating the key is the fix'));
  assert.ok(page.includes('Tests that do not exist, or do not run'));
  assert.ok(page.includes('No path for a failure'));
  assert.ok(page.includes('SlopCheck Free'));
  assert.ok(!page.includes('A$'), 'no price may be invented for this index');
});
