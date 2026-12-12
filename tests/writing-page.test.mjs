import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/index.astro', import.meta.url), 'utf8');

test('Writing page carries FAQPage schema driven by the visible faqEntries array', () => {
  assert.ok(page.includes("'@type': 'ItemList'"), 'missing existing ItemList schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('`${site.url}/writing`'), 'missing canonical writing URL');
  assert.ok(page.includes('jsonLd={[itemListJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="writing-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Writing FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('Short reports from the work'));
  assert.ok(page.includes('no launch announcements and no thought leadership'));
  assert.ok(page.includes('comes from something we read or measured'));
  assert.ok(page.includes('reading AI-generated codebases and production systems in Australia: common faults, maintenance slowdowns, launch readiness, and benchmark evidence'));
  assert.ok(page.includes('original research with open datasets'));
  assert.ok(page.includes('roughly once a month'));
  assert.ok(page.includes('unsubscribe in one click'));
  assert.ok(!page.includes('A$'), 'no price invented for the writing page');
});
