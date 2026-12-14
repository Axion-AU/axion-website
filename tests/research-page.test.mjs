import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/research/index.astro', import.meta.url), 'utf8');

test('Research index carries FAQPage and ItemList schema driven by visible faqEntries', () => {
  assert.ok(page.includes("'@type': 'ItemList'"), 'missing ItemList schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('`${site.url}/research`'), 'missing canonical research URL');
  assert.ok(page.includes('jsonLd={[itemListJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="research-faq-heading"'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Research FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('45 of 102') && page.includes('22 of 98'));
  assert.ok(page.includes('200'));
  assert.ok(page.includes('100'));
  assert.ok(page.includes('12 Dec 2026'));
  assert.ok(page.includes('Subscribe'));
  assert.ok(page.includes('AI crawler census'));
  assert.ok(page.includes('13 Dec 2026') || page.includes('13 December 2026'));
  assert.ok(page.includes('/research/ai-crawler-census'));
  assert.ok(!page.includes('A$'), 'no price invented for the research index');
});
