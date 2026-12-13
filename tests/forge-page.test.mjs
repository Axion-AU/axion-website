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
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Forge page FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('personal training programme that adapts'));
  assert.ok(page.includes('goal, equipment, experience and available days'));
  assert.ok(page.includes('share the adaptive coach as a foundation'));
  assert.ok(page.includes('fitness policies, exercise content and UX'));
  assert.ok(page.includes('does not call it yet'));
  assert.ok(page.includes('one profile per user, owned by that user'));
  assert.ok(page.includes('No availability or price for Forge is published'));
  // No price, enrolment or availability invented — the venture publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for Forge');
});

test('Forge is linked from current work and site navigation to its dedicated page', () => {
  assert.ok(venturesData.includes("name: 'Forge'"));
  assert.ok(siteData.includes("label: 'Forge'"));
  assert.ok(siteData.includes("href: '/ventures/forge'"));
});
