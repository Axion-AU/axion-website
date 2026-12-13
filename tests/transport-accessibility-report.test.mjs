import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  formatEntries,
  meltonBusSampleRows,
  railSampleRows,
  transportSampleMeta,
} from '../src/data/transport-accessibility-sample.ts';

const page = readFileSync(new URL('../src/pages/transport-accessibility-report.astro', import.meta.url), 'utf8');
const dataSource = readFileSync(new URL('../src/data/transport-accessibility-sample.ts', import.meta.url), 'utf8');

test('regenerated GTFS sample is Axion-owned and contains zero partisan branding', () => {
  assert.equal(transportSampleMeta.owner, 'Axion Ventures');
  assert.equal(transportSampleMeta.gtfsModified, '2026-12-10');
  assert.doesNotMatch(page + dataSource, /\bfusion\b|k\.\s*hunt|transportscore\.fusionparty/i);
});

test('Melton rail and local bus sample rows preserve verified Dec 2026 GTFS values', () => {
  const melton = railSampleRows.find((r) => r.name === 'Melton');
  const watergardens = railSampleRows.find((r) => r.name === 'Watergardens');
  assert.ok(melton && watergardens);
  assert.equal(melton.score, 79.2);
  assert.equal(melton.fy2425Entries, null);
  assert.equal(formatEntries(melton.fy2425Entries), 'Not in metro file (V/Line)');
  assert.equal(watergardens.score, 96.8);
  assert.equal(formatEntries(watergardens.fy2425Entries), '1,295,450');

  const route453 = meltonBusSampleRows.find((r) => r.route === '453');
  const route464 = meltonBusSampleRows.find((r) => r.route === '464');
  assert.ok(route453 && route464);
  assert.equal(route453.medianScore, 50.0);
  assert.equal(route464.medianScore, 85.0);
  assert.equal(meltonBusSampleRows.length, 11);
});

test('offer page exposes both fixed-price enquiry tiers without premature checkout', () => {
  assert.match(page, /Suburb or site brief.*A\$79/);
  assert.match(page, /LGA data pack: A\$490/);
  assert.match(page, /mailto:\$\{site\.email\}/);
  assert.match(page, /Enquire without upfront payment|No payment now|without premature checkout/i);
  assert.match(page, /trackSafeEvent\('transport_brief_enquiry_clicked'/);
});
