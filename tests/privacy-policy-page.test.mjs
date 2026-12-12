import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);

test('Privacy policy page carries FAQPage schema only for the privacy slug', () => {
  assert.ok(page.includes("policy.slug === 'privacy'"), 'missing privacy-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: privacyFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/policies/privacy'));
  assert.ok(page.includes('jsonLd={isPrivacy ? privacyFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="privacy-policy-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Privacy FAQ answers stay grounded in the published policy facts', () => {
  assert.ok(page.includes('name, email address, enquiry topic and message'));
  assert.ok(page.includes('Cloudflare provides website infrastructure'));
  assert.ok(page.includes('form uses Resend to deliver enquiries'));
  assert.ok(page.includes('only added after you confirm by email'));
  assert.ok(page.includes('one-click unsubscribe'));
  assert.ok(page.includes('does not sell or share subscriber addresses'));
  assert.ok(page.includes('We do not sell personal information'));
  assert.ok(page.includes('self-hosted Umami analytics'));
  assert.ok(page.includes('Google Tag Manager (GTM-5N4VZ5L7)'));
  assert.ok(page.includes('?analytics=off'));
  assert.ok(page.includes('Do Not Track or Global Privacy Control'));
  assert.ok(page.includes('access, correction, a copy or deletion'));
  // No price invented — this policy page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for the privacy policy');
});
