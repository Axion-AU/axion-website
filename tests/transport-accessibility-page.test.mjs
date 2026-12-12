import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/transport-accessibility-report.astro', import.meta.url),
  'utf8',
);

test('Transport accessibility page carries Service and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Victorian Public Transport Accessibility Briefs'"));
  assert.ok(page.includes('jsonLd={transportJsonLd}'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes("href: '/transport-accessibility-report'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Transport FAQ answers stay grounded in the published methodology, tiers and exclusions', () => {
  assert.ok(page.includes('0–100 headway curve'));
  assert.ok(page.includes('7-day service consistency (40%)'));
  assert.ok(page.includes('data.ptv.vic.gov.au/downloads/gtfs.zip'));
  assert.ok(page.includes('FY 2024–25'));
  assert.ok(page.includes('A$79 ex GST delivered in 2 working days'));
  assert.ok(page.includes('A$490 ex GST delivered in 3 working days'));
  assert.ok(page.includes("price: '79'"));
  assert.ok(page.includes("price: '490'"));
  assert.ok(page.includes('No payment is taken now'));
  assert.ok(page.includes('statutory planning sign-off and legal advice are all excluded'));
  assert.ok(page.includes('id="transport-faq-heading"'));
});
