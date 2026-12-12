import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slopcheck.astro', import.meta.url), 'utf8');
const tools = readFileSync(new URL('../src/pages/tools/index.astro', import.meta.url), 'utf8');

test('SlopCheck page carries SoftwareApplication, Service, BreadcrumbList and FAQPage schema', () => {
  for (const type of ['SoftwareApplication', "'Service'", 'BreadcrumbList', 'FAQPage']) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'SlopCheck Full-Tree Report'"));
  assert.ok(page.includes("price: '79'"));
  assert.ok(page.includes('jsonLd={slopcheckJsonLd}'));
});

test('SlopCheck FAQ answers stay grounded in the published tiers and static-only limit', () => {
  assert.ok(page.includes('never leaves your device'));
  assert.ok(page.includes('250 prioritised public GitHub files'));
  assert.ok(page.includes('30–90 minutes'));
  assert.ok(page.includes('analyses static repository files only'));
  assert.ok(page.includes('id="slopcheck-faq-heading"'));
});

test('/tools links the SlopCheck card and collection schema lists it', () => {
  assert.ok(tools.includes('href="/slopcheck"'));
  assert.ok(tools.includes("name: 'SlopCheck free code quality scan'"));
});
