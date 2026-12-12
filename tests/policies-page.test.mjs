import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/policies/index.astro', import.meta.url), 'utf8');

test('/policies carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop - not duplicated.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="policies-faq-heading"'));
});

test('/policies FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('business ethics and social responsibility; AI and automation; privacy and your data'));
  assert.ok(page.includes('does not impersonate people, invent credentials or present a digital representative as human'));
  assert.ok(page.includes('GTM-5N4VZ5L7'));
  assert.ok(page.includes('?analytics=off'));
  assert.ok(page.includes('agrees the scope and price for client work in writing, and agrees changes before charging for them'));
  assert.ok(page.includes('looks for maintained free and open-source software before building an equivalent'));
  assert.ok(page.includes('topic=policy'));
});
