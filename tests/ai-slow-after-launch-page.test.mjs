import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const template = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');
const postSrc = readFileSync(new URL('../src/data/writing/posts/ai-app-slow-after-launch.ts', import.meta.url), 'utf8');

test('AI-slow-after-launch article carries FAQPage and Article schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(template.includes("'@type': 'Article'"), 'missing Article');
  assert.ok(template.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(!template.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in template');
  assert.ok(postSrc.includes("slug: 'ai-app-slow-after-launch'"));
  assert.ok(postSrc.includes('faq:'));
});

test('AI-slow FAQ answers stay grounded in the published article', () => {
  assert.ok(postSrc.includes('145'));
  assert.ok(postSrc.includes('test files failed to load') || postSrc.includes('failed to load'));
  assert.ok(postSrc.includes('1,636'));
  assert.ok(postSrc.includes('Time to a trustworthy answer'));
  assert.ok(postSrc.includes('SlopCheck'));
  assert.ok(!postSrc.includes('A$'), 'no price may be invented on article');
});
