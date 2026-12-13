import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/forecourt-receipt-check.astro', import.meta.url),
  'utf8',
);

test('Forecourt page carries Service and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Forecourt receipt check setup'"));
  assert.ok(page.includes('jsonLd={forecourtJsonLd}'));
  assert.ok(page.includes("href: '/forecourt-receipt-check'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Forecourt FAQ answers stay grounded in the published demo, tiers and limits', () => {
  assert.ok(page.includes('browser'));
  assert.ok(page.includes('duplicate'));
  assert.ok(page.includes('A$99'));
  assert.ok(page.includes("price: '99'"));
  assert.ok(page.includes('point-of-sale (POS)') || page.includes('POS'));
  assert.ok(page.includes('credentials'));
  assert.ok(page.includes('No payment upfront'));
  assert.ok(page.includes('id="forecourt-faq-heading"'));
});
