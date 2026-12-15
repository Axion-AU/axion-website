import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');

test('Homepage carries FAQPage schema with visible FAQ without duplicating WebSite or BreadcrumbList', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(!page.includes('breadcrumbs={['), 'root page carries no breadcrumb trail');
  assert.ok(page.includes('id="home-faq-heading"'));
});

test('Homepage FAQ answers stay grounded in the published homepage facts', () => {
  assert.ok(page.includes('Melbourne'));
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('A$759 including GST'));
  assert.ok(page.includes('A$5,390 including GST'));
  assert.ok(!page.includes('A$539 including GST'));
  assert.ok(!page.includes('A$10,890 including GST'));
  assert.ok(page.includes('Fusion'));
  assert.ok(page.includes('Zetto') || page.includes('Ventures'));
});
