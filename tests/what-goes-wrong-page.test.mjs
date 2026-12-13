import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');

test('What-goes-wrong article carries FAQPage schema scoped to its slug', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes("post.slug === 'what-goes-wrong-in-ai-built-code'"), 'FAQ must be slug-scoped');
  assert.ok(page.includes('[articleJsonLd, faqJsonLd]'), 'existing Article schema must be preserved alongside FAQPage');
  assert.ok(page.includes('id="what-goes-wrong-faq-heading"'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('What-goes-wrong FAQ answers stay grounded in the published article', () => {
  assert.ok(page.includes('internal inventory of 145 repositories'));
  assert.ok(page.includes('read the exit code, not the summary line'));
  assert.ok(page.includes('strict mode is on'));
  assert.ok(page.includes('live key spent time in git history'));
  assert.ok(page.includes('rotating the key'));
  assert.ok(page.includes('node_modules, dist, .next and build'));
  assert.ok(page.includes('over 900 lines'));
  assert.ok(page.includes('dangerouslySetInnerHTML'));
  assert.ok(page.includes('signing up as a new user in an incognito window'));
  assert.ok(page.includes('40-file sample per repository'));
  assert.ok(page.includes('needs no account, and reads only what you make public'));
});
