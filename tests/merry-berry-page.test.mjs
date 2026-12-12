import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);

test('Merry Berry page carries FAQPage schema only for the merry-berry-acai slug', () => {
  assert.ok(page.includes("item.slug === 'merry-berry-acai'"), 'missing merry-berry-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: merryBerryFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/merry-berry-acai'));
  assert.ok(page.includes('jsonLd={isMerryBerry ? merryBerryFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="merry-berry-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Merry Berry FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('a student project that became a practical study in motivation, incentives and remote collaboration'));
  assert.ok(page.includes('dates it to 2023 and gives its status as Archived'));
  assert.ok(page.includes('A fully remote university team built the application while juggling coursework and part-time jobs, with no formal manager'));
  assert.ok(page.includes('The listed evidence is a remote team, incentive design and a university project'));
  assert.ok(page.includes('The page states the software shipped, but momentum fractured midway'));
  assert.ok(page.includes('clear structure, shared ownership and aligned incentives matter as much as technical skill'));
  assert.ok(page.includes('informs how Axion structures accountability and compensation today'));
  assert.ok(page.includes('publishes no price, enrolment step or availability process'));
  // No price invented — this venture page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for Merry Berry Açaí');
});
