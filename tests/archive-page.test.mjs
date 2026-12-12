import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/work/archive.astro', import.meta.url), 'utf8');

test('Archive page carries FAQPage schema wired through BaseLayout jsonLd', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Archive FAQ answers stay grounded in the published archive entries', () => {
  assert.ok(page.includes('show how our engineering practices and operating rules formed over time'));
  assert.ok(page.includes('Transport Inequality Engine (2026, Live)'));
  assert.ok(page.includes('PoliCRM (2025, Delivered)'));
  assert.ok(page.includes('Merry Berry Açaí (2023, Archived)'));
  assert.ok(page.includes('scores every public transport stop in Victoria for access, frequency and connectivity'));
  assert.ok(page.includes('built in 48 hours to check party membership records against electoral rolls'));
  assert.ok(page.includes('now retired'));
  assert.ok(page.includes('remote student project that shaped Axion’s focus on clear structure and aligned incentives'));
  assert.ok(page.includes('publishes no price, enrolment step or availability date'));
  assert.ok(page.includes('id="archive-faq-heading"'));
  // No price invented — the page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the archive');
});
