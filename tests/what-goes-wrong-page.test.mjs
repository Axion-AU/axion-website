import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const template = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');
const postSrc = readFileSync(new URL('../src/data/writing/posts/what-goes-wrong-in-ai-built-code.ts', import.meta.url), 'utf8');

test('What-goes-wrong article carries FAQPage and Article schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(template.includes("'@type': 'Article'"), 'missing Article');
  assert.ok(template.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(!template.includes('BreadcrumbList'));
  assert.ok(postSrc.includes("slug: 'what-goes-wrong-in-ai-built-code'"));
  assert.ok(postSrc.includes('faq:'));
});

test('What-goes-wrong FAQ answers stay grounded in the published article', () => {
  assert.ok(!postSrc.includes('second year of changes costs three times'));
  assert.ok(postSrc.includes('Revoke or rotate the key'));
  assert.ok(postSrc.includes('exit code'));
  assert.ok(postSrc.includes('.env'));
  assert.ok(postSrc.includes('dangerouslySetInnerHTML'));
  assert.ok(postSrc.includes('SlopCheck'));
  assert.ok(!postSrc.includes('A$'));
});
