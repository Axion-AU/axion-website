import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pastVentures } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);
const tie = pastVentures.find((v) => v.slug === 'tie');

const venturesData = readFileSync(new URL('../src/data/ventures.ts', import.meta.url), 'utf8');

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
  assert.ok(tie.summary.includes('Public Transport Victoria (PTV) timetable data'));
  assert.ok(venturesData.includes('residential land use'));
  assert.ok(venturesData.includes('orbital connections'));
  assert.ok(venturesData.includes('OpenStreetMap Nominatim'));
  assert.ok(!page.includes('A$'), 'no price invented for the Transport Inequality Engine');
});

test('Transport Inequality Engine links the Victorian transport accessibility briefs page (internal-linking audit)', () => {
  assert.ok(venturesData.includes("href: '/transport-accessibility-report'"));
  assert.ok(venturesData.includes("label: 'Victorian Public Transport Accessibility Briefs'"));
});
