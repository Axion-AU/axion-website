import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/services.astro', import.meta.url), 'utf8');

test('Services page carries Service, BreadcrumbList and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", 'BreadcrumbList', 'FAQPage']) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={[serviceJsonLd, breadcrumbSchema, faqSchema]}'));
});

test('Services FAQ answers stay grounded in published areas, steps and terms', () => {
  assert.ok(page.includes('decide what to build, build and ship, harden and rescue'));
  assert.ok(page.includes('Replies arrive within two business days'));
  assert.ok(page.includes('A$490 second opinion (3 working days from access)'));
  assert.ok(page.includes('A$9,900 platform discovery (2 weeks from access)'));
  assert.ok(page.includes('excluding GST'));
  assert.ok(page.includes('remain in your name'));
  assert.ok(page.includes('do not certify a system as safe for live use'));
  assert.ok(page.includes('id="services-faq-heading"'));
});

test('Services links Bundlebound and QuarantineCheck from the open-source card (internal-linking audit)', () => {
  assert.ok(page.includes('<a href="/bundlebound">Bundlebound</a>'));
  assert.ok(page.includes('<a href="/quarantine-check">QuarantineCheck</a>'));
});
