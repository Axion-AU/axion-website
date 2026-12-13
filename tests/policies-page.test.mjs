import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/policies/index.astro', import.meta.url), 'utf8');

test('/policies carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="policies-faq-heading"'));
});

test('/policies FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('GTM-5N4VZ5L7'));
  assert.ok(page.includes('?analytics=off'));
  assert.ok(page.includes('self-hosted Umami analytics'));
  assert.ok(page.includes('Do Not Track'));
  assert.ok(page.includes('Global Privacy Control'));
  assert.ok(page.includes('disclose material AI involvement'));
  assert.ok(page.includes('topic=policy'));
  assert.ok(!page.includes('A$'), 'no price may be invented on /policies');
});
