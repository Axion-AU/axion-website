import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Security policy page carries FAQPage schema only for the security slug', () => {
  assert.ok(page.includes("policy.slug === 'security'"), 'missing security-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: securityPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/security'));
  assert.ok(page.includes('jsonLd={isSecurityPolicy ? securityPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="security-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Security policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('assesses foreseeable harm, the sensitivity of the information involved and its ability to operate or support what it delivers'));
  assert.ok(page.includes('matches access controls, testing and verification to that assessment'));
  assert.ok(page.includes('agrees responsibilities for sensitive information, maintenance and escalation before work starts'));
  assert.ok(page.includes('declines work when the risk exceeds its capacity or where necessary insurance, professional support or other safeguards cannot be arranged'));
  assert.ok(page.includes('communicates material limitations in its work'));
  assert.ok(page.includes('handles suspected incidents in line with applicable obligations and the responsibilities agreed for the service'));
  assert.ok(page.includes('publishes no specific price, certification or outcome claim'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the security policy');
});
