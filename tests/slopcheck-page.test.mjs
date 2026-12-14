import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slopcheck.astro', import.meta.url), 'utf8');

test('SlopCheck page carries SoftwareApplication, Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'SoftwareApplication'", "'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={slopcheckJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('SlopCheck FAQ answers stay grounded in the published tiers and static-only limit', () => {
  assert.ok(page.includes('browser'));
  assert.ok(page.includes('GitHub'));
  assert.ok(page.includes('ZIP'));
  assert.ok(page.includes('500'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('incl. GST'));
  assert.ok(page.includes('id="slopcheck-faq-heading"'));
});
