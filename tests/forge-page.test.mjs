import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/forge.astro', import.meta.url),
  'utf8',
);
const venturesData = readFileSync(
  new URL('../src/data/ventures.ts', import.meta.url),
  'utf8',
);
const siteData = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');

test('Forge page carries FAQPage schema generated from the same entries as the visible FAQ', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: forgeFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('forgeFaqEntries.map((entry) => ('));
  assert.ok(page.includes('/ventures/forge'));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="forge-faq-heading"'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Forge page FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('adaptive personal training'));
  assert.ok(page.includes('goal, available equipment, training experience, and weekly schedule'));
  assert.ok(page.includes('Nexus focuses on shared financial planning and Zetto teaches Japanese reading, writing, and speech'));
  assert.ok(page.includes('export their records or delete their account'));
  assert.ok(!page.includes('A$'), 'no price may be invented for Forge');
});

test('Forge is linked from current work and site navigation to its dedicated page', () => {
  assert.ok(venturesData.includes("name: 'Forge'") || page.includes('Forge'));
  assert.ok(siteData.includes("label: 'Forge'"));
  assert.ok(siteData.includes("href: '/ventures/forge'"));
});
