import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { transportVenture } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/tie.astro', import.meta.url),
  'utf8',
);
const venturesData = readFileSync(new URL('../src/data/ventures.ts', import.meta.url), 'utf8');

test('Transport Inequality Engine page carries its own FAQPage schema without duplicate breadcrumb schema', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('tieFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/tie'));
  assert.ok(page.includes('id="tie-faq-heading"'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Transport Inequality Engine page leads with the live tool and verified method limits', () => {
  assert.equal(transportVenture.status, 'Live');
  assert.ok(page.includes('Explore public transport access across Victoria.'));
  assert.ok(page.includes('Open Fusion Transport Score'));
  assert.ok(page.includes('Read the scoring methodology'));
  assert.ok(page.includes('a score of 100 represents frequent services'));
  assert.ok(page.includes('dated Public Transport Victoria timetable snapshot'));
  assert.ok(page.includes('do not report real time delays'));
  assert.ok(page.includes('Fusion operates and deploys Fusion Transport Score'));
  assert.ok(page.includes('Verified timetable scores'));
  assert.ok(page.includes('Melton'));
  assert.ok(page.includes('Diggers Rest'));
  assert.ok(page.includes('Watergardens'));
  assert.ok(page.includes('What the scores help you do.'));
  assert.ok(page.includes('It is not a rating of actual passenger experience or universal accessibility.'));
  assert.ok(page.includes('Who builds and runs Fusion Transport Score?'));
  assert.ok(page.includes('Are the scores live or real time?'));
  assert.ok(!page.includes('A$'), 'no price invented for the Transport Inequality Engine');
});

test('Transport Inequality Engine method details stay grounded in the data', () => {
  assert.ok(venturesData.includes('residential land use'));
  assert.ok(venturesData.includes('orbital connections'));
  assert.ok(venturesData.includes('OpenStreetMap Nominatim'));
  assert.ok(venturesData.includes('General Transit Feed Specification (GTFS)'));
});

test('Transport Inequality Engine links the Victorian transport accessibility briefs page (internal-linking audit)', () => {
  assert.ok(venturesData.includes("href: '/transport-accessibility-report'"));
  assert.ok(venturesData.includes("label: 'Victorian Public Transport Accessibility Briefs'"));
});
