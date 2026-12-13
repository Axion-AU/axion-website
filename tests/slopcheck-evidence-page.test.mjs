import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const template = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');
const postSrc = readFileSync(new URL('../src/data/writing/posts/slopcheck-worked-codebase-evidence.ts', import.meta.url), 'utf8');

test('SlopCheck evidence article carries FAQPage and Article schema without duplicate BreadcrumbList', () => {
  assert.ok(template.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(template.includes("'@type': 'Article'"), 'missing Article');
  assert.ok(template.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(!template.includes('BreadcrumbList'));
  assert.ok(postSrc.includes("slug: 'slopcheck-worked-codebase-evidence'"));
  assert.ok(postSrc.includes('faq:'));
});

test('SlopCheck evidence FAQ answers stay grounded in the published article', () => {
  assert.ok(postSrc.includes('861'));
  assert.ok(postSrc.includes('369'));
  assert.ok(postSrc.includes('100.00% recall'));
  assert.ok(postSrc.includes('expressjs/express'));
  assert.ok(postSrc.includes('OWASP-Benchmark/BenchmarkPython'));
  assert.ok(postSrc.includes('slopcheck.axionventures.com.au/methodology/'));
  assert.ok(!postSrc.includes('A$'));
});
