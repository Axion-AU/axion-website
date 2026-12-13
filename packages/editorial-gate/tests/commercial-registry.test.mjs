import test from 'node:test';
import assert from 'node:assert/strict';
import { checkOfferRegistry } from '../src/rules/commercial-consistency.mjs';

const registry = [
  { id: 'report', name: 'SlopCheck Full-Tree Report', price: 'A$79', gst: 'incl. GST' },
  { id: 'second-opinion', name: 'Engineering Second Opinion', price: 'A$490', gst: 'ex GST' },
  { id: 'platform-discovery', name: 'Platform Discovery', price: 'A$9,900', gst: 'ex GST' },
];

test('registered JSON-LD offer price and currency are checked', () => {
  const findings = checkOfferRegistry({
    route: 'slopcheck.html',
    jsonLdBlocks: [{
      '@type': 'Product',
      name: 'SlopCheck Full-Tree Report',
      offers: { '@type': 'Offer', price: '89', priceCurrency: 'USD' },
    }],
  }, registry);
  assert.deepEqual(findings.map((finding) => finding.rule), [
    'commercial-registry-jsonld-price',
    'commercial-registry-jsonld-currency',
  ]);
});

test('named copy with an explicit conflicting amount and GST term is flagged', () => {
  const findings = checkOfferRegistry({
    route: 'slopcheck.html',
    proseBlocks: ['The SlopCheck Full-Tree Report costs A$89 ex GST.'],
  }, registry);
  assert.deepEqual(findings.map((finding) => finding.rule), [
    'commercial-registry-prose-price',
    'commercial-registry-prose-gst',
  ]);
});

test('correct offers pass and adjacent offer cards are not cross-matched', () => {
  const findings = checkOfferRegistry({
    route: 'assess.html',
    proseBlocks: ['Engineering Second Opinion is A$490 ex GST. Platform Discovery is A$9,900 ex GST.'],
    jsonLdBlocks: [{
      '@type': 'Product',
      name: 'Engineering Second Opinion',
      offers: { '@type': 'Offer', price: '490', priceCurrency: 'AUD' },
    }],
  }, registry);
  assert.deepEqual(findings, []);
});

test('unregistered or unnamed Offer nodes are left to other integrity rules', () => {
  assert.deepEqual(checkOfferRegistry({
    route: 'page.html',
    jsonLdBlocks: [{ '@type': 'Offer', price: '10', priceCurrency: 'USD' }],
    proseBlocks: ['A new service costs A$10.'],
  }, registry), []);
});

test('a services paragraph does not assign a neighbouring offer price or GST to Platform Discovery', () => {
  const findings = checkOfferRegistry({
    route: 'index.html',
    proseBlocks: [
      'Fixed-fee assessments add human engineering judgement, with a second opinion at A$539 including GST and platform discovery at A$10,890 including GST. Ongoing engineering and our five-day rescue sprint at A$2,739 including GST deliver hands-on fixes and new features.',
    ],
  }, registry);
  assert.deepEqual(findings, []);
});

test('a paragraph comparing Engineering Second Opinion and Prototype Rescue is not cross-matched', () => {
  const comparison = 'Automated checks locate syntax hazards, exposed secrets, and structural bloat fast, whereas an Engineering Second Opinion (A$490 ex GST) or Prototype Rescue sprint (A$2,490 ex GST) tests live user journeys, payment webhooks, and database permissions directly in a staging environment.';
  for (const route of ['slopcheck.html', 'tools/repair-or-rebuild.html']) {
    assert.deepEqual(checkOfferRegistry({ route, proseBlocks: [comparison] }, registry), []);
  }
});
