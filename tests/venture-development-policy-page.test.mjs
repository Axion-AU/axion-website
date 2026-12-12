import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Venture development policy page carries FAQPage schema only for the venture-development slug', () => {
  assert.ok(page.includes("policy.slug === 'venture-development'"), 'missing venture-development-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: ventureDevelopmentPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/venture-development'));
  assert.ok(page.includes('jsonLd={isVentureDevelopmentPolicy ? ventureDevelopmentPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="venture-development-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Venture development policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('describes venture status accurately and qualifies proposed or untested outcomes'));
  assert.ok(page.includes('people affected, the shortcomings of existing solutions and evidence that people want an alternative'));
  assert.ok(page.includes('assesses costs, the capital and operations required, who benefits as the business grows and what harm could result'));
  assert.ok(page.includes('uses that evidence to proceed, revise the model or pause'));
  assert.ok(page.includes('revenue grows because customers, workers and communities get better outcomes'));
  assert.ok(page.includes('stated aims, distinct from baseline contractual commitments'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the venture development policy');
});
