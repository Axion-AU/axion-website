import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pastVentures } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);
const tie = pastVentures.find((v) => v.slug === 'tie');

test('Transport Inequality Engine page carries FAQPage schema only for the tie slug', () => {
  assert.ok(page.includes("item.slug === 'tie'"), 'missing tie-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('tieFaqEntries'));
  assert.ok(page.includes('/ventures/${item.routeSlug}'));
  assert.ok(page.includes("isTie ? 'tie-faq-heading'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Transport Inequality Engine FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(tie);
  assert.equal(tie.status, 'Live in production');
  assert.ok(tie.summary.includes('PTV GTFS dataset'));
  assert.ok(page.includes('residential land use'));
  assert.ok(page.includes('orbital and cross-suburb bus and rail connections'));
  assert.ok(page.includes('OpenStreetMap Nominatim without saving user addresses'));
  assert.ok(!page.includes('A$'), 'no price invented for the Transport Inequality Engine');
});
