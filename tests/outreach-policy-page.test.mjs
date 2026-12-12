import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Outreach policy page carries FAQPage schema only for the outreach slug', () => {
  assert.ok(page.includes("policy.slug === 'outreach'"), 'missing outreach-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: outreachPolicyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/outreach'));
  assert.ok(page.includes('jsonLd={isOutreachPolicy ? outreachPolicyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="outreach-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Outreach policy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('only when it has a lawful basis and the message is relevant to the recipient'));
  assert.ok(page.includes('identifies itself, explains why it is writing and provides a working way to opt out'));
  assert.ok(page.includes('does not use fabricated claims, credentials or relationships'));
  assert.ok(page.includes('respects opt-outs and retains the minimum information needed to honour them'));
  assert.ok(page.includes('covered by the same rules on identification, consent and unsubscribing'));
  assert.ok(page.includes('reply to the message or contact Axion directly'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the outreach policy');
});
