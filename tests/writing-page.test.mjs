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
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Writing FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('AI-assisted software'));
  assert.ok(page.includes('SlopCheck benchmark calibration'));
  assert.ok(page.includes('Research'));
  assert.ok(page.includes('/rss.xml'));
  assert.ok(page.includes('one-click unsubscribe'));
  assert.ok(!page.includes('A$'), 'no price invented for the writing page');
});
