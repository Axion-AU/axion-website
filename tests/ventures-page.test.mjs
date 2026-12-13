import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/ventures/index.astro', import.meta.url), 'utf8');

test('/ventures carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop - not duplicated.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="ventures-faq-heading"'));
});

test('/ventures FAQ answers stay grounded in the published page facts', () => {
  assert.ok(page.includes('Independent software ventures built by Axion in Melbourne'));
  assert.ok(page.includes('Transport Inequality Engine'));
  assert.ok(page.includes('complete PTV GTFS dataset'));
  assert.ok(page.includes('shared financial planning and saving for individuals and couples'));
  assert.ok(page.includes('no authorisation to take deposits and offers no financial products'));
  assert.ok(page.includes('Forge is in active development'));
  assert.ok(page.includes('Japanese language learning through reading, writing and speech'));
  assert.ok(page.includes('adaptive coach as a foundation'));
  assert.ok(page.includes('No price or general availability is published on this page'));
});

test('/ventures lists MunchRun in earlier studio work (internal-linking audit)', () => {
  assert.ok(page.includes('href="/ventures/munchrun"'));
  assert.ok(page.includes('Paused delivery concept'));
  assert.ok(page.includes('Food delivery designed around living wages and commission-free restaurants.'));
});
