import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/tender-check.astro', import.meta.url), 'utf8');

test('Tender Check page carries Service, BreadcrumbList and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", 'BreadcrumbList', 'FAQPage']) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Tender and Grant Claim Check'"));
  assert.ok(page.includes("price: '490'"));
  assert.ok(page.includes('jsonLd={jsonLd}'));
});

test('Tender Check FAQ answers stay grounded in the published fee, scope and limits', () => {
  assert.ok(page.includes('claim by claim against your source documents'));
  assert.ok(page.includes('supported, unsupported, or needs evidence'));
  assert.ok(page.includes('no account access is needed'));
  assert.ok(page.includes('Three working days'));
  assert.ok(page.includes('50% on booking and 50% on delivery'));
  assert.ok(page.includes('excluding GST'));
  assert.ok(page.includes('not bid writing, legal advice, or a guarantee of award'));
  assert.ok(page.includes('id="tender-check-faq-heading"'));
});
