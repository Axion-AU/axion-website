import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pausedVentures } from '../src/data/ventures.ts';

const page = readFileSync(
  new URL('../src/pages/ventures/zetto.astro', import.meta.url),
  'utf8',
);
const zetto = pausedVentures.find((v) => v.slug === 'zetto');

test('Zetto page carries its own FAQPage schema without duplicate breadcrumb schema', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('faqEntries.map((entry) => ({'));
  assert.ok(page.includes('/ventures/zetto'));
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="zetto-faq-heading"'));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Zetto page follows the approved paused narrative and availability facts', () => {
  assert.ok(zetto);
  assert.equal(zetto.status, 'Paused');
  assert.equal(zetto.statusTone, 'hold');
  assert.ok(page.includes('Make Japanese a language you can use.'));
  assert.ok(page.includes('From recognition to expression'));
  assert.ok(page.includes("Zetto&rsquo;s product build is paused pending demand evidence. No public product is"));
  assert.ok(page.includes('available.'));
  assert.ok(page.includes('Practise across reading, writing and speech.'));
  assert.ok(page.includes('No live AI tutor, speech scoring, app listing or public product is'));
  assert.ok(page.includes('Ask about Zetto'));
  assert.ok(page.includes('There is no waitlist or early access.'));
  assert.ok(page.includes('Why is Zetto paused?'));
  assert.ok(page.includes('/images/brands/zetto.svg'));
  assert.ok(!page.includes('A$'), 'no price invented for a paused venture');
});
