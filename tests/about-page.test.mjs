import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/about.astro', import.meta.url), 'utf8');

test('About page carries FAQPage schema driven by the visible faqEntries array', () => {
  assert.ok(page.includes("'@type': 'AboutPage'"), 'missing AboutPage schema');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('`${site.url}/about`'), 'missing canonical about URL');
  assert.ok(page.includes('jsonLd={[aboutJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('id="about-faq-heading"'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('About FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('Ethan Cornwill'));
  assert.ok(page.includes('13 years'));
  assert.ok(page.includes('32 years'));
  assert.ok(page.includes('MagnetLab'));
  assert.ok(page.includes('Melbourne'));
  assert.ok(!page.includes('A$'), 'no price invented for the about page');
});

test('About links the MagnetLab founder-history page from body copy (internal-linking audit)', () => {
  assert.ok(page.includes('href="/ventures/magnetlab"'));
  assert.ok(page.includes('<a href="/ventures/magnetlab">MagnetLab</a>'));
});
