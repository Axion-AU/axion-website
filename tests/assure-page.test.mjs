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
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — keep it wired.
  assert.ok(page.includes("breadcrumbs={["));
  assert.ok(page.includes("name: 'Axion Assure', href: '/assure'"));
});

test('Assure FAQ answers stay grounded in the published products, fees and limits', () => {
  assert.ok(page.includes('SlopCheck for AI-built codebases'));
  assert.ok(page.includes('one codebase check plus one document set'));
  assert.ok(page.includes('lead-engineer-reviewed action list'));
  assert.ok(page.includes('within three working days'));
  assert.ok(page.includes('A$990 excluding GST'));
  assert.ok(page.includes('50% on booking and 50% on delivery'));
  assert.ok(page.includes('one consolidated revision round'));
  assert.ok(page.includes('A$490 excluding GST'));
  assert.ok(page.includes('No production changes are made without your approval'));
  assert.ok(page.includes('unrelated follow-on fixes are quoted separately'));
  assert.ok(page.includes('id="assure-faq-heading"'));
});
