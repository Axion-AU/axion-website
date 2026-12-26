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
  assert.equal(archive.length, 2);
  assert.ok(archive.some((item) => item.name === 'PoliCRM'));
  assert.ok(archive.some((item) => item.name === 'Merry Berry Açaí'));
  assert.ok(!archive.some((item) => item.slug === 'transport-inequality-engine'), 'live transport tool belongs on its venture page');
  assert.ok(page.includes('PoliCRM'));
  assert.ok(page.includes('Merry Berry Açaí'));
  assert.ok(page.includes('id="archive-faq-heading"'));
  assert.ok(!page.includes('A$'), 'no price may be invented for the archive');
});
