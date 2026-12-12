import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Open-source policy page carries FAQPage schema only for the open-source slug', () => {
  assert.ok(page.includes("policy.slug === 'open-source'"), 'missing open-source-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: openSourcePolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/open-source'));
  assert.ok(page.includes('jsonLd={isOpenSourcePolicy ? openSourcePolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="open-source-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Open-source policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('looks for maintained free and open-source software before building an equivalent or introducing a proprietary dependency'));
  assert.ok(page.includes('complies with licence and attribution requirements, including when it charges for software or services'));
  assert.ok(page.includes('discloses the relevant licence terms before adopting it'));
  assert.ok(page.includes('chooses licences for its own products according to the product and its obligations'));
  assert.ok(page.includes('contributes reusable fixes and improvements upstream'));
  assert.ok(page.includes('dependencies and formats people can replace or maintain independently'));
  assert.ok(page.includes('publishes no specific price, certification or outcome claim'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the open-source policy');
});
