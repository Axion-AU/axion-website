import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { policies } from '../src/data/policies.ts';

const template = readFileSync(
  new URL('../src/pages/policies/[slug].astro', import.meta.url),
  'utf8',
);
const policy = policies.find((p) => p.slug === 'venture-development');

test('Venture development policy template carries unified FAQPage schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(template.includes('policy.faq.map((entry) => ({'));
  assert.ok(template.includes('/policies/${policy.slug}'));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
});

test('Venture development policy FAQ and commitments stay grounded in published facts', () => {
  assert.ok(policy);
  assert.ok(policy.faq.length >= 2);
  const aimsText = Array.isArray(policy.aims) ? policy.aims.join(' ') : (policy.aims ?? '');
  const combined = `${policy.commitments.join(' ')} ${aimsText} ${policy.faq.map((f) => `${f.question} ${f.answer}`).join(' ')}`;
  assert.match(combined, /describe venture status accurately/i);
  assert.match(combined, /shortcomings of existing solutions/i);
  assert.match(combined, /MunchRun/);
  assert.doesNotMatch(combined, /A\$/);
});
