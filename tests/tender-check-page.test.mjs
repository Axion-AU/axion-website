import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/tender-check.astro', import.meta.url), 'utf8');

test('Tender Check page carries Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Tender and Grant Claim Check'"));
  assert.ok(page.includes("price: '490'"));
  assert.ok(page.includes('jsonLd={jsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Tender Check FAQ answers stay grounded in the published fee, scope and limits', () => {
  assert.ok(page.includes('A$490'));
  assert.ok(page.includes('ex GST') || page.includes('excluding GST'));
  assert.ok(page.includes('three working days'));
  assert.ok(page.includes('50%'));
  assert.ok(page.includes('bid writing'));
  assert.ok(page.includes('id="tender-check-faq-heading"'));
});
