import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/tools/repair-or-rebuild.astro', import.meta.url), 'utf8');

test('Repair-or-rebuild page carries WebApplication, BreadcrumbList and FAQPage schema', () => {
  for (const type of ["'@type': 'WebApplication'", 'BreadcrumbList', 'FAQPage']) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={[toolSchema, breadcrumbSchema, faqSchema]}'));
});

test('Repair-or-rebuild FAQ answers stay grounded in the published decision guide and limits', () => {
  assert.ok(page.includes('repair that area first'));
  assert.ok(page.includes('This tool does not inspect your code'));
  assert.ok(page.includes('compare full replacement with staged migration'));
  assert.ok(page.includes('does not certify a system as safe for live use'));
  assert.ok(page.includes('3 working days from access'));
  assert.ok(page.includes('id="repair-faq-heading"'));
});
