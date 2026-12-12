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
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — keep it wired.
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(page.includes("name: 'AI Prototype Rescue Sprint', href: '/prototype-rescue'"));
});

test('Prototype Rescue FAQ answers stay grounded in the published sprint facts', () => {
  assert.ok(page.includes('one critical workflow'));
  assert.ok(page.includes('coming from Lovable, Bolt, Replit, Cursor or Claude Code') || page.includes('Lovable, Bolt, Replit, Cursor or Claude Code'));
  assert.ok(page.includes('A$2,490 excluding GST'));
  assert.ok(page.includes('five working days'));
  assert.ok(page.includes('Repository or export access'));
  assert.ok(page.includes('50% on booking and 50% on delivery'));
  assert.ok(page.includes('one consolidated revision round'));
  assert.ok(page.includes('No production changes are made without your approval') || page.includes('no production changes are made without your approval'));
  assert.ok(page.includes('No whole-app redesign, migration, certification, or live release'));
  assert.ok(page.includes('A$490 second opinion'));
  assert.ok(page.includes('id="prototype-rescue-faq-heading"'));
});
