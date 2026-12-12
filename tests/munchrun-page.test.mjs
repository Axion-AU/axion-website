import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/munchrun.astro', import.meta.url),
  'utf8',
);

test('MunchRun venture page carries FAQPage schema only on its own page', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/munchrun'));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="munchrun-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('MunchRun FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('proposed food delivery business designed around living wages'));
  assert.ok(page.includes('Delivery concept · Paused'));
  assert.ok(page.includes('Development is paused and MunchRun currently offers no delivery service'));
  assert.ok(page.includes('charges restaurants zero commission'));
  assert.ok(page.includes('pay delivery workers a living wage'));
  assert.ok(page.includes('dispatch routing, local batching and transparent pricing'));
  assert.ok(page.includes('one clear price for convenient delivery'));
  assert.ok(!page.includes('A$'), 'no price invented for a paused venture');
});
