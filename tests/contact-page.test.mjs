import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/contact.astro', import.meta.url), 'utf8');

test('Contact page carries FAQPage schema with visible FAQ, BreadcrumbList via BaseLayout', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="contact-faq-heading"'));
});

test('Contact FAQ answers stay grounded in the published enquiry facts', () => {
  assert.ok(page.includes('hello@axionventures.com.au'));
  assert.ok(page.includes('two business days'));
  assert.ok(page.includes('on-call engineering') || page.includes('AI prototype rescue'));
  assert.ok(!page.includes('A$'), 'no invented price on /contact');
});
