import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/services.astro', import.meta.url), 'utf8');

test('Services page carries Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={[serviceJsonLd, faqSchema]}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Services FAQ answers stay grounded in published areas, fees and terms', () => {
  assert.ok(page.includes('platform discovery'));
  assert.ok(page.includes('A$690'));
  assert.ok(page.includes('A$2,490'));
  assert.ok(page.includes('A$4,900'));
  assert.ok(page.includes('ex GST'));
  assert.ok(page.includes('id="services-faq-heading"'));
});
