import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { archive } from '../src/data/ventures.ts';

const page = readFileSync(new URL('../src/pages/work/archive.astro', import.meta.url), 'utf8');

test('Archive page carries FAQPage schema wired through BaseLayout jsonLd', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Archive FAQ answers stay grounded in the published archive entries', () => {
  assert.equal(archive.length, 3);
  assert.ok(page.includes('Transport Inequality Engine'));
  assert.ok(page.includes('PoliCRM'));
  assert.ok(page.includes('Merry Berry Açaí'));
  assert.ok(page.includes('General Transit Feed Specification (GTFS)'));
  assert.ok(page.includes('id="archive-faq-heading"'));
  assert.ok(!page.includes('A$'), 'no price may be invented for the archive');
});
