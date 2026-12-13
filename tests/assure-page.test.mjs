import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/assure.astro', import.meta.url), 'utf8');

test('Assure page carries CollectionPage, Service and FAQPage schema', () => {
  for (const type of ["'@type': 'CollectionPage'", "'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Axion Assure Launch-Readiness Pass'"));
  assert.ok(page.includes("price: '990'"));
  assert.ok(page.includes('jsonLd={jsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(page.includes("name: 'Axion Assure', href: '/assure'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Assure FAQ answers stay grounded in the published products, fees and limits', () => {
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('Tender Check'));
  assert.ok(page.includes('Bundlebound'));
  assert.ok(page.includes('QuarantineCheck'));
  assert.ok(page.includes('A$990'));
  assert.ok(page.includes('A$490'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('ex GST') || page.includes('excluding GST'));
  assert.ok(page.includes('id="assure-faq-heading"'));
});
