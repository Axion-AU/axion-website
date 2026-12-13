import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'ethics');

test('Ethics policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('Ethics policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const aimsText = Array.isArray(policy.aims) ? policy.aims.join(' ') : (policy.aims ?? '');
  const combined = `${policy.commitments.join(' ')} ${aimsText} ${policy.faq.map((f) => f.answer).join(' ')}`;
  assert.match(combined, /decline work and business models that depend on deception/i);
  assert.match(combined, /agree compensation and responsibilities clearly/i);
  assert.match(combined, /pricing and operating decisions affect customers, workers and the communities/i);
  assert.doesNotMatch(combined, /A\$/);
});
