import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);

test('Zetto venture page carries FAQPage schema only for the zetto slug', () => {
  assert.ok(page.includes("item.slug === 'zetto'"), 'missing zetto-only condition');
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: zettoFaqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/zetto'));
  assert.ok(page.includes('jsonLd={isZetto ? zettoFaqJsonLd : undefined}'));
  assert.ok(page.includes('id="zetto-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Zetto FAQ answers stay grounded in the published venture facts', () => {
  assert.ok(page.includes('Japanese language learning product built by Axion Ventures'));
  assert.ok(page.includes('reading, writing and speech'));
  assert.ok(page.includes('Recognising a word in a quiz and recalling it in a conversation are different skills'));
  assert.ok(page.includes('practise producing Japanese rather than only recognising it'));
  assert.ok(page.includes('lists it as a current studio venture for 2026 with the status "In progress"'));
  assert.ok(page.includes('real-time voice interfaces, TypeScript and speech interfaces'));
  assert.ok(page.includes('does not state that Zetto is available to join or give a price'));
  assert.ok(!page.includes('A$'), 'no price invented for an in-progress venture');
});
