import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/assess.astro', import.meta.url), 'utf8');
const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');

test('Assess page carries Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Engineering Second Opinion'"));
  assert.ok(page.includes("price: '690'"));
  assert.ok(page.includes("price: '4900'"));
  assert.ok(page.includes('jsonLd={assessJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Assess FAQ answers stay grounded in the published fixed fees and limits', () => {
  assert.ok(page.includes('Engineering Second Opinion'));
  assert.ok(page.includes('Platform Discovery'));
  assert.ok(page.includes('A$690'));
  assert.ok(page.includes('A$4,900'));
  assert.ok(page.includes('ex GST') || page.includes('excluding GST'));
  assert.ok(page.includes('id="assess-faq-heading"'));
  assert.ok(llms.includes('A$690 ex GST Engineering Second Opinion'));
  assert.ok(llms.includes('A$4,900 ex GST Platform Discovery'));
  assert.ok(!llms.includes('A$490 ex GST Engineering Second Opinion'));
  assert.ok(!llms.includes('A$9,900 ex GST Platform Discovery'));
});
