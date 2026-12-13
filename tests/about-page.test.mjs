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
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes("breadcrumbs={["));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('About FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('independent venture studio and engineering practice founded by Ethan'));
  assert.ok(page.includes('On-call Forward Deployed Engineering'));
  assert.ok(page.includes('AI prototype rescue sprints'));
  assert.ok(page.includes('Axion Assure (including SlopCheck code audits and tender claim checks)'));
  assert.ok(page.includes('13 years of experience in open-source software'));
  assert.ok(page.includes('32 years in enterprise software environments'));
  assert.ok(page.includes('MagnetLab is prior professional experience, not an Axion venture or client engagement'));
  assert.ok(page.includes('confirm in writing who is doing the work'));
  assert.ok(page.includes('hypothetical particle proposed to explain why physical structure holds'));
  assert.ok(!page.includes('A$'), 'no price invented for the about page');
});

test('About links the MagnetLab founder-history page from body copy (internal-linking audit)', () => {
  assert.ok(page.includes('href="/ventures/magnetlab"'));
  assert.ok(page.includes('<a href="/ventures/magnetlab">MagnetLab</a>'));
});
