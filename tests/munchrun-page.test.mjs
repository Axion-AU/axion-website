import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ventures } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/munchrun.astro', import.meta.url),
  'utf8',
);
const munchrun = ventures.find((v) => v.slug === 'munchrun');

test('MunchRun venture page carries FAQPage schema only on its own page', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/munchrun'));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="munchrun-faq-heading"'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('MunchRun FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(munchrun);
  assert.equal(munchrun.status, 'Delivery concept · Paused');
  assert.ok(page.includes('zero-commission delivery model') || page.includes('commission'));
  assert.ok(page.includes('local route batching'));
  assert.ok(page.includes('currently operates no delivery marketplace'));
  assert.ok(!page.includes('A$'), 'no price invented for a paused venture');
});
