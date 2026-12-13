import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/ventures/index.astro', import.meta.url), 'utf8');

test('/ventures carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="ventures-faq-heading"'));
});

test('/ventures FAQ answers stay grounded in the published page facts', () => {
  assert.ok(page.includes('General Transit Feed Specification (GTFS)'));
  assert.ok(page.includes('adaptive coaching foundation') || page.includes('shared coaching engine'));
  assert.ok(page.includes('/policies/venture-development') || page.includes('venture-development policy'));
  assert.ok(!page.includes('A$'), 'no price invented on /ventures');
});

test('/ventures lists MunchRun in earlier studio work (internal-linking audit)', () => {
  assert.ok(page.includes('href="/ventures/munchrun"'));
  assert.ok(page.includes('MunchRun'));
  assert.ok(page.includes('Paused delivery concept'));
});
