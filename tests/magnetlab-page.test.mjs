import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);

test('MagnetLab page carries FAQPage schema only for the magnetlab slug', () => {
  assert.ok(page.includes("item.slug === 'magnetlab'"), 'missing magnetlab-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: magnetlabFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/magnetlab'));
  assert.ok(page.includes('jsonLd={isMagnetlab ? magnetlabFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="magnetlab-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('MagnetLab FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('part of founder Ethan Cornwill'));
  assert.ok(page.includes('several years of software engineering and technical leadership'));
  assert.ok(page.includes('Before founding Axion, Ethan Cornwill worked at MagnetLab'));
  assert.ok(page.includes('not an Axion venture and was not an Axion client'));
  assert.ok(page.includes('prior professional experience that informs how Axion is run'));
  assert.ok(page.includes('status "Prior professional experience"'));
  assert.ok(page.includes('No specific years are published on this page'));
  assert.ok(page.includes('publishes no price, enrolment step or availability process'));
  // No price invented — this venture page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for MagnetLab');
});
