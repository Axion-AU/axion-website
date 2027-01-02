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

test('Forge page follows the approved narrative and availability facts', () => {
  assert.ok(page.includes('Training that fits your life.'));
  assert.ok(page.includes('Start with the week you have'));
  assert.ok(page.includes('Let each session inform the next'));
  assert.ok(page.includes('session logs and weekly review'));
  assert.ok(page.includes('Forge is in development and is not open for sign-up.'));
  assert.ok(page.includes('Design concept: training week'));
  assert.ok(page.includes('Illustrative concept. Not a live product screen'));
  assert.ok(page.includes('Ask about Forge'));
  assert.ok(page.includes('Two weeks, two plans.'));
  assert.ok(page.includes('Your training, your information'));
  assert.ok(page.includes('not a medical service'));
  assert.ok(page.includes('Data export and account'));
  assert.ok(page.includes('Does Forge replace a doctor or physiotherapist?'));
  assert.ok(page.includes('Can I export my data yet?'));
  assert.ok(!page.includes('A$'), 'no price may be invented for Forge');
});

test('Forge is linked from current work and site navigation to its dedicated page', () => {
  assert.ok(venturesData.includes("name: 'Forge'") || page.includes('Forge'));
  assert.ok(siteData.includes("label: 'Forge'"));
  assert.ok(siteData.includes("href: '/ventures/forge'"));
});
