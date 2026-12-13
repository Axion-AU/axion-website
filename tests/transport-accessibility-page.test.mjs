import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/transport-accessibility-report.astro', import.meta.url),
  'utf8',
);

test('Transport accessibility page carries Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Victorian Public Transport Accessibility Briefs'"));
  assert.ok(page.includes('jsonLd={transportJsonLd}'));
  assert.ok(page.includes("href: '/transport-accessibility-report'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Transport FAQ answers stay grounded in the published methodology, tiers and exclusions', () => {
  assert.ok(page.includes('PTV GTFS'));
  assert.ok(page.includes('FY 2024–25'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('A$490'));
  assert.ok(page.includes('ex GST'));
  assert.ok(page.includes("price: '79'"));
  assert.ok(page.includes("price: '490'"));
  assert.ok(page.includes('No payment now'));
  assert.ok(page.includes('id="transport-faq-heading"'));
});
