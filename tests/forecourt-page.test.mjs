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
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes("href: '/forecourt-receipt-check'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Forecourt FAQ answers stay grounded in the published demo, tiers and limits', () => {
  assert.ok(page.includes('one pending and one missing receipt'));
  assert.ok(page.includes('does not upload or store pasted rows'));
  assert.ok(page.includes('do not paste credentials, customer details or prices'));
  assert.ok(page.includes('Matching is case-insensitive'));
  assert.ok(page.includes('duplicates do not inflate coverage'));
  assert.ok(page.includes('A one-off A$99 setup'));
  assert.ok(page.includes("price: '99'"));
  assert.ok(page.includes('No POS integration, portal access, submission'));
  assert.ok(page.includes('It excludes POS integration, portal access, submission and compliance sign-off'));
  assert.ok(page.includes('no payment is taken now'));
  assert.ok(page.includes('do not send receipts or credentials in your first email'));
  assert.ok(page.includes('id="forecourt-faq-heading"'));
});
