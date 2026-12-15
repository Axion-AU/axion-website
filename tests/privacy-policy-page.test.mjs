import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'privacy');

test('Privacy policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('Privacy policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const aimsText = Array.isArray(policy.aims) ? policy.aims.join(' ') : (policy.aims ?? '');
  const combined = `${policy.commitments.join(' ')} ${aimsText} ${policy.faq.map((f) => f.answer).join(' ')}`;
  assert.match(combined, /name, email address, enquiry topic and message/);
  assert.match(combined, /Cloudflare/);
  assert.match(combined, /Resend/);
  assert.match(combined, /self-hosted Umami analytics/);
  assert.match(combined, /Google Tag Manager/);
  assert.match(combined, /Resend processes subscriber addresses to deliver the newsletter/);
  assert.match(combined, /These controls do not describe SlopCheck advertising settings/);
  assert.match(combined, /Paid full-tree orders upload the nominated snapshot/);
  assert.match(combined, /\?analytics=off/);
  assert.match(combined, /Do Not Track/);
  assert.match(combined, /Global Privacy Control/);
  assert.doesNotMatch(combined, /A\$/);
});
