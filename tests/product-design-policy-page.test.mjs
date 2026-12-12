import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Product-design policy page carries FAQPage schema only for the product-design slug', () => {
  assert.ok(page.includes("policy.slug === 'product-design'"), 'missing product-design-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: productDesignPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/product-design'));
  assert.ok(page.includes('jsonLd={isProductDesignPolicy ? productDesignPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="product-design-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Product-design policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('uses clear language for consequential choices'));
  assert.ok(page.includes('avoids manipulative defaults, obstructive cancellation and artificial dependency'));
  assert.ok(page.includes('considers accessibility and privacy when designing and testing a product'));
  assert.ok(page.includes('explains how users can access or export their data and what limitations apply'));
  assert.ok(page.includes('favours interoperable formats, useful exports, understandable interfaces and defaults that limit unnecessary data sharing'));
  assert.ok(page.includes('publishes no specific price, certification or outcome claim'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the product-design policy');
});
