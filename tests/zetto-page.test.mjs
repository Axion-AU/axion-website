import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pastVentures } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);
const zetto = pastVentures.find((v) => v.slug === 'zetto');

test('Zetto venture page carries FAQPage schema only for the zetto slug', () => {
  assert.ok(page.includes("item.slug === 'zetto'"), 'missing zetto-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('zettoFaqEntries'));
  assert.ok(page.includes('/ventures/${item.routeSlug}'));
  assert.ok(page.includes("'zetto-faq-heading'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Zetto FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(zetto);
  assert.equal(zetto.status, 'In progress');
  assert.ok(zetto.summary.includes('reading, writing and speech'));
  assert.ok(zetto.sections.some((s) => s.body.some((p) => p.includes('live speech production'))));
  assert.ok(page.includes('not yet available for public use'));
  assert.ok(!page.includes('A$'), 'no price invented for an in-progress venture');
});
