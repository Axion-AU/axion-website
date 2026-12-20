import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/prototype-rescue.astro', import.meta.url), 'utf8');

test('Prototype Rescue page carries Service and FAQPage schema', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'AI Prototype Rescue Sprint'"));
  assert.ok(page.includes("price: '2490'"));
  assert.ok(page.includes('jsonLd={jsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(page.includes("name: 'AI Prototype Rescue Sprint', href: '/prototype-rescue'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Prototype Rescue FAQ answers stay grounded in the published sprint facts', () => {
  assert.ok(page.includes('A$2,490'));
  assert.ok(page.includes('ex GST') || page.includes('excluding GST'));
  assert.ok(page.includes('five working days'));
  assert.ok(page.includes('50%'));
  assert.ok(page.includes('690'));
  assert.ok(page.includes('id="prototype-rescue-faq-heading"'));
});

test('Prototype Rescue page answers Lovable and Australian rescue searches', () => {
  assert.ok(page.includes('Lovable & AI Prototype Rescue in Australia'));
  assert.ok(page.includes('Do you fix Lovable apps that break in production?'));
  assert.ok(page.includes('Lovable and AI prototype rescue in Australia.'));
});
