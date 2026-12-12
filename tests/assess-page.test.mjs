import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/assess.astro', import.meta.url), 'utf8');

test('Assess page carries Service, BreadcrumbList and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", 'BreadcrumbList', 'FAQPage']) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Engineering Second Opinion'"));
  assert.ok(page.includes("price: '490'"));
  assert.ok(page.includes("price: '9900'"));
  assert.ok(page.includes('jsonLd={assessJsonLd}'));
});

test('Assess FAQ answers stay grounded in the published fixed fees and limits', () => {
  assert.ok(page.includes('technical question: build versus buy'));
  assert.ok(page.includes('read-only repository access (GitHub or GitLab)'));
  assert.ok(page.includes('within two business days'));
  assert.ok(page.includes('3 working days from access'));
  assert.ok(page.includes('do not certify a system as safe for live use'));
  assert.ok(page.includes('excluding GST'));
  assert.ok(page.includes('id="assess-faq-heading"'));
});
