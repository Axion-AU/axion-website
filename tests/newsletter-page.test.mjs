import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/newsletter.astro', import.meta.url), 'utf8');

test('/newsletter carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="newsletter-faq-heading"'));
});

test('/newsletter FAQ answers stay grounded in the published page and form facts', () => {
  assert.ok(page.includes('month'));
  assert.ok(page.includes('confirm'));
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('unsubscribe'));
  assert.ok(!page.includes('A$'), 'no price invented for /newsletter');
});
