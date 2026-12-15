import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'commercial');

test('Commercial policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('Commercial policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const combined = `${policy.commitments.join(' ')} ${policy.faq.map((f) => f.answer).join(' ')}`;
  assert.match(combined, /disclose prices, applicable charges, renewal terms and cancellation conditions/i);
  assert.match(combined, /scope and price for client work in writing/i);
  assert.match(combined, /avoid hidden charges/i);
  assert.match(combined, /Australian dollars \(A\$\)/);
});
