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

test('Nexus FAQ answers stay grounded in the published page and venture facts', () => {
  assert.ok(nexus);
  assert.ok(nexus.description.includes('manage money together'));
  assert.ok(nexus.economics.includes('without selling user data, running ads'));
  assert.ok(page.includes('not yet available for public use'));
  assert.ok(nexus.availability.includes('no authorisation to take deposits and offers no financial products'));
  assert.ok(!page.includes('A$'), 'no price invented for an in-development venture');
});
