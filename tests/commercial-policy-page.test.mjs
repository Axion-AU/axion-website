import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Commercial policy page carries FAQPage schema only for the commercial slug', () => {
  assert.ok(page.includes("policy.slug === 'commercial'"), 'missing commercial-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: commercialPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/commercial'));
  assert.ok(page.includes('jsonLd={isCommercialPolicy ? commercialPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="commercial-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Commercial policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('discloses prices, applicable charges, renewal terms and cancellation conditions before purchase or agreement'));
  assert.ok(page.includes('agrees the scope and price for client work in writing, and agrees changes before charging for them'));
  assert.ok(page.includes('avoids hidden charges and cancellation processes designed to deter people from leaving'));
  assert.ok(page.includes('For subscriptions, Axion explains the ongoing service customers pay for'));
  assert.ok(page.includes('agrees access, ownership, handover and any third-party licensing terms up front'));
  assert.ok(page.includes('considers smaller scopes or different commercial arrangements when they fit the work and both parties can meet the terms'));
  assert.ok(page.includes('This policy states the commitments above and publishes no specific price'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the commercial policy');
});
