import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const template = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');
const postSrc = readFileSync(new URL('../src/data/writing/posts/vibe-coded-app-production-readiness-checklist.ts', import.meta.url), 'utf8');

test('Vibe-checklist article carries FAQPage and Article schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(template.includes("'@type': 'Article'"), 'missing Article');
  assert.ok(template.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(!template.includes('BreadcrumbList'));
  assert.ok(postSrc.includes("slug: 'vibe-coded-app-production-readiness-checklist'"));
  assert.ok(postSrc.includes('faq:'));
});

test('Vibe-checklist FAQ answers stay grounded in the published article', () => {
  assert.ok(postSrc.includes('NEXT_PUBLIC_') && postSrc.includes('VITE_'));
  assert.ok(postSrc.includes('Row-Level Security'));
  assert.ok(postSrc.includes('idempotency'));
  assert.ok(postSrc.includes('lockfile'));
  assert.ok(postSrc.includes('SlopCheck'));
  assert.ok(postSrc.includes('A$990 excluding GST'));
  assert.ok(postSrc.includes('another tenant’s records'));
  assert.ok(postSrc.includes('available to browser code'));
});
