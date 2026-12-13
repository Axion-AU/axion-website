import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'outreach');

test('Outreach policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('Outreach policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const combined = `${policy.commitments.join(' ')} ${policy.faq.map((f) => f.answer).join(' ')}`;
  assert.match(combined, /lawful basis and the message is relevant/i);
  assert.match(combined, /identify Axion.*provide a working way to opt out/i);
  assert.match(combined, /do not use fabricated claims, credentials or relationships/i);
  assert.doesNotMatch(combined, /A\$/);
});
