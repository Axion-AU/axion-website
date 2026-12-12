import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);

test('Transport Inequality Engine page carries FAQPage schema only for the tie slug', () => {
  assert.ok(page.includes("item.slug === 'tie'"), 'missing tie-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: tieFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/tie'));
  assert.ok(page.includes('jsonLd={isTie ? tieFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="tie-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Transport Inequality Engine FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('full-corpus scoring engine for Melbourne public transport'));
  assert.ok(page.includes('complete PTV GTFS dataset'));
  assert.ok(page.includes('status "Live in production"'));
  assert.ok(page.includes('deployed publicly as Fusion Transport Score'));
  assert.ok(page.includes('Every Melbourne public transport stop'));
  assert.ok(page.includes('scored 0 to 100 from the full PTV GTFS corpus'));
  assert.ok(page.includes('dasymetric population modelling'));
  assert.ok(page.includes('suburb-to-suburb orbital connections'));
  assert.ok(page.includes('OpenStreetMap Nominatim without storing addresses'));
  assert.ok(page.includes('timestamped GTFS snapshot'));
  assert.ok(page.includes('publishes no price, enrolment step or availability process'));
  assert.ok(page.includes('Rust, TypeScript, Leaflet and PTV GTFS open data'));
  // No price invented — this venture page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the Transport Inequality Engine');
});
