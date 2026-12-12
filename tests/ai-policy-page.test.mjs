import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('AI policy page carries FAQPage schema only for the ai slug', () => {
  assert.ok(page.includes("policy.slug === 'ai'"), 'missing ai-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: aiPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/ai'));
  assert.ok(page.includes('jsonLd={isAiPolicy ? aiPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="ai-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('AI policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('discloses material AI involvement where it affects how someone should interpret or rely'));
  assert.ok(page.includes('verifies AI-assisted work in proportion to its consequences'));
  assert.ok(page.includes('assigns human responsibility for the decisions and outcomes it controls'));
  assert.ok(page.includes('Automated systems may operate and communicate on Axion’s behalf'));
  assert.ok(page.includes('named digital representative must be identifiable as such'));
  assert.ok(page.includes('does not impersonate people, invent credentials or present a digital representative as human'));
  assert.ok(page.includes('agrees how confidential material may be handled before using it with an external AI provider'));
  assert.ok(page.includes('decisions and approvals that belong to clients and users'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the ai policy');
});
