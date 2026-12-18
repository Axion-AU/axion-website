import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/index.astro', import.meta.url), 'utf8');

test('Writing page carries ItemList schema without an unnecessary FAQ', () => {
  assert.ok(page.includes("'@type': 'ItemList'"), 'missing existing ItemList schema');
  assert.ok(!page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={itemListJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Writing page provides article and subscription information', () => {
  assert.ok(page.includes('AI-built software'));
  assert.ok(page.includes('href="/research"'), 'writing page must route to research');
  assert.ok(page.includes('/rss.xml'));
  assert.match(page, /one-click\s+unsubscribe/);
  assert.ok(!page.includes('A$'), 'no price invented for the writing page');
});
