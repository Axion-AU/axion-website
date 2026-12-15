import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'ai');

test('AI policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('AI policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const combined = `${policy.commitments.join(' ')} ${policy.faq.map((f) => f.answer).join(' ')}`;
  assert.match(combined, /disclose material AI involvement/i);
  assert.match(combined, /verify AI-assisted work in proportion to its consequences/i);
  assert.match(combined, /human accountability|human responsibility|human engineering review/i);
  assert.doesNotMatch(combined, /A\$/);
});
