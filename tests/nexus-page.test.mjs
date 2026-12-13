import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/ventures/nexus.astro', import.meta.url), 'utf8');

test('Nexus page carries FAQPage schema wired through BaseLayout jsonLd', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Nexus FAQ answers stay grounded in the published page and venture facts', () => {
  assert.ok(page.includes('shared planning workspace'));
  assert.ok(page.includes('advertising impressions, or behavioural data brokerage'));
  assert.ok(page.includes('shared adaptive coaching engine'));
  assert.ok(page.includes('holds no banking licence or authorisation to take deposits'));
  assert.ok(!page.includes('A$'), 'no price invented for an in-development venture');
});
