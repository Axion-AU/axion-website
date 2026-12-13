import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/work/index.astro', import.meta.url), 'utf8');

test('/work carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="work-faq-heading"'));
});

test('/work FAQ answers stay grounded in the published page facts', () => {
  assert.ok(page.includes('Fusion Party Australia'));
  assert.ok(page.includes('Work Archive'));
  assert.ok(page.includes('Transport Inequality Engine'));
  assert.ok(page.includes('Platform Discovery (A$9,900 ex GST'));
  assert.ok(page.includes('PoliCRM'));
});
