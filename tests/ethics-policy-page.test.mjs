import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Ethics policy page carries FAQPage schema only for the ethics slug', () => {
  assert.ok(page.includes("policy.slug === 'ethics'"), 'missing ethics-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: ethicsPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/ethics'));
  assert.ok(page.includes('jsonLd={isEthicsPolicy ? ethicsPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="ethics-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Ethics policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('declines work and business models that depend on deception, exploitation or keeping people dependent on a problem Axion claims to solve'));
  assert.ok(page.includes('agrees compensation and responsibilities clearly with the people who do paid work for Axion'));
  assert.ok(page.includes('considers how pricing and operating decisions affect customers, workers and the communities in which it operates'));
  assert.ok(page.includes('presents the aims as stated aims distinct from baseline contractual commitments'));
  assert.ok(page.includes('use the returns to sustain livelihoods, invest in better products and take on work that benefits more people'));
  assert.ok(page.includes('publishes no specific price, certification or outcome claim'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the ethics policy');
});
