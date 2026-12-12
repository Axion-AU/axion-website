import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/work/index.astro', import.meta.url), 'utf8');

test('/work carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop - not duplicated.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="work-faq-heading"'));
});

test('/work FAQ answers stay grounded in the published page facts', () => {
  assert.ok(page.includes('Selected production software systems built by Axion Ventures in Melbourne'));
  assert.ok(page.includes('two production systems built for Fusion Party Australia'));
  assert.ok(page.includes('hash-bound ballot state machine'));
  assert.ok(page.includes('Better Auth membership gating'));
  assert.ok(page.includes('three-signal verification gate with human approval required by default'));
  assert.ok(page.includes('Transport Inequality Engine (2026'));
  assert.ok(page.includes('No price is published on this page itself'));
});
