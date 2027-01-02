import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ventures } from '../src/data/ventures.ts';

const page = readFileSync(new URL('../src/pages/ventures/nexus.astro', import.meta.url), 'utf8');
const nexus = ventures.find((item) => item.slug === 'nexus');

test('Nexus page carries FAQPage schema wired through BaseLayout jsonLd', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Nexus page follows the approved narrative and availability facts', () => {
  assert.ok(nexus);
  assert.equal(nexus.status, 'In development');
  assert.ok(page.includes('Money should make sense together.'));
  assert.ok(page.includes('Plan around shared goals'));
  assert.ok(page.includes('Choose what you share'));
  assert.ok(page.includes('You cannot open an account'));
  assert.ok(page.includes('Nexus is not a bank, is not'));
  assert.ok(page.includes('authorised to accept deposits and offers no financial products'));
  assert.ok(page.includes('Design concept: shared goals'));
  assert.ok(page.includes('Synthetic data'));
  assert.ok(page.includes('/contact?topic=nexus'));
  assert.ok(page.includes('Ask about Nexus'));
  assert.ok(page.includes('https://nexus.axionventures.com.au/'));
  assert.ok(page.includes('Visit Nexus'));
  assert.ok(!page.includes('A$'), 'no price invented for an in-development venture');
});
