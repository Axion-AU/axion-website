import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slc.astro', import.meta.url), 'utf8');

test('SLC page carries Article and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={slcJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('SLC FAQ answers stay grounded in the published framework page', () => {
  assert.ok(page.includes('Simple, Lovable, Complete'));
  assert.ok(page.includes('Jason Cohen'));
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('A$2,490'));
  assert.ok(page.includes('ex GST'));
  assert.ok(page.includes('id="slc-faq-heading"'));
});
