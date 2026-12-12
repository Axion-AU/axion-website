import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/newsletter.astro', import.meta.url), 'utf8');

test('/newsletter carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop - not duplicated.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="newsletter-faq-heading"'));
});

test('/newsletter FAQ answers stay grounded in the published page and form facts', () => {
  assert.ok(page.includes('how often GitHub merge protections are broken'));
  assert.ok(page.includes('roughly once a month'));
  assert.ok(page.includes('research and benchmarks'));
  assert.ok(page.includes('SlopCheck, Bundlebound, QuarantineCheck and MergeGate'));
  assert.ok(page.includes('ticking nothing sends all three'));
  assert.ok(page.includes('You are only on the list once you confirm'));
  assert.ok(page.includes('never sells or shares your address'));
  assert.ok(page.includes('one-click unsubscribe'));
  assert.ok(page.includes('no sales sequences'));
});
