import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/tools/repair-or-rebuild.astro', import.meta.url), 'utf8');

test('Repair-or-rebuild page carries WebApplication and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'WebApplication'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={[toolSchema, faqSchema]}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Repair-or-rebuild FAQ answers stay grounded in the published decision guide and limits', () => {
  assert.ok(page.includes('six questions'));
  assert.ok(page.includes('action plan'));
  assert.ok(page.includes('A$490'));
  assert.ok(page.includes('A$2,490'));
  assert.ok(page.includes('ex GST'));
  assert.ok(page.includes('id="repair-faq-heading"'));
});
