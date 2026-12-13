import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/melton-transport-accessibility-scores.astro', import.meta.url),
  'utf8',
);
const railCsv = readFileSync(
  new URL('../public/research/melton-transport-scores-rail-2026.csv', import.meta.url),
  'utf8',
);
const busCsv = readFileSync(
  new URL('../public/research/melton-transport-scores-bus-2026.csv', import.meta.url),
  'utf8',
);
const data = readFileSync(
  new URL('../src/data/transport-accessibility-sample.ts', import.meta.url),
  'utf8',
);

test('transport scores dataset page carries FAQPage + Dataset schema generated from the page entries', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes("'@type': 'Dataset'"), 'missing Dataset schema');
  assert.ok(page.includes('mainEntity: scoresFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('scoresFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/research/melton-transport-accessibility-scores'));
  assert.ok(page.includes('jsonLd={[datasetJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="transport-scores-faq-heading"'));
  // Tables render live from the shared sample arrays — the page cannot drift from the report page.
  assert.ok(page.includes('railSampleRows.map((row) => ('));
  assert.ok(page.includes('meltonBusSampleRows.map((row) => ('));
  assert.ok(page.includes('transportSampleMeta.methodology'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('transport scores answers stay grounded in the published GTFS sample facts', () => {
  assert.ok(page.includes('data.ptv.vic.gov.au/downloads/gtfs.zip'));
  assert.ok(page.includes('14–20 December 2026'));
  assert.ok(page.includes('FY 2024–25'));
  assert.ok(page.includes('Watergardens and Sunshine'));
  assert.ok(page.includes('96.8'));
  assert.ok(page.includes('79.2'));
  assert.ok(page.includes('94.2'));
  assert.ok(page.includes('85.0'));
  assert.ok(page.includes('50.0'));
  assert.ok(page.includes('Not in metro file (V/Line)'));
  assert.ok(page.includes('no real-time delay tracking'));
  // Prices only as published on the transport accessibility report page.
  assert.ok(page.includes('A$79 ex GST'));
  assert.ok(page.includes('A$490'));
  assert.ok(!page.includes('A$2,490'), 'no unrelated price may be invented for this dataset');
});

test('CSV downloads match the sample data arrays row for row', () => {
  const railLines = railCsv.trim().split('\n');
  const busLines = busCsv.trim().split('\n');
  assert.equal(railLines[0], 'station,network,corridor,peak_headway_min,offpeak_headway_min,saturday_headway_min,weekday_span_hrs,active_days,score,fy2425_entries');
  assert.equal(busLines[0], 'route,description,stops,median_peak_headway_min,median_offpeak_headway_min,median_saturday_headway_min,median_span_hrs,active_days,median_score');
  // 9 rail stations and 11 bus routes in the published Dec 2026 sample (data file counts).
  assert.equal(railLines.length - 1, (data.match(/id: 'vic:rail:/g) || []).length);
  assert.equal(busLines.length - 1, (data.match(/route: '/g) || []).length);
  assert.ok(railLines.some((line) => line.startsWith('Melton,V/Line regional,Melton LGA,24.3,26.2,40.6,19.3,7,79.2,')));
  assert.ok(railLines.some((line) => line.startsWith('Diggers Rest,Metro electrified')));
  assert.ok(railLines.some((line) => line.includes(',94.2,')));
  assert.ok(busLines.some((line) => line.startsWith('453,')));
  assert.ok(busLines.some((line) => line.startsWith('464,')));
  assert.ok(data.includes("id: 'vic:rail:MEL'"));
  assert.ok(data.includes("route: '464'"));
});
