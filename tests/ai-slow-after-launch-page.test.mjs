import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');

test('AI-slow-after-launch article carries FAQPage schema scoped to its slug', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes("post.slug === 'ai-app-slow-after-launch'"), 'FAQ must be slug-scoped');
  assert.ok(page.includes('[articleJsonLd, faqJsonLd]'), 'existing Article schema must be preserved alongside FAQPage');
  assert.ok(page.includes('id="ai-slow-faq-heading"'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('AI-slow FAQ answers stay grounded in the published article', () => {
  assert.ok(page.includes('while a change that took an afternoon in month one now takes a week'));
  assert.ok(page.includes('what grew is the work between deciding on a change and knowing the change is safe'));
  assert.ok(page.includes('finding where the code lives, making the edit, and working out whether the edit broke something else'));
  assert.ok(page.includes('spend an hour reading before typing the first line'));
  assert.ok(page.includes('Time to a trustworthy answer'));
  assert.ok(page.includes('a one-line change touching eleven files means one fact is copied eleven times'));
  assert.ok(page.includes('a price in the database, a config file and a hardcoded fallback gives three answers to one question'));
  assert.ok(page.includes('One change a week is enough; the trend is the finding, not the number'));
  assert.ok(page.includes('read 145 repositories across its own ventures, a partner organisation and personal projects'));
  assert.ok(page.includes('all nine test files failed to load still printed 149 passing tests'));
  assert.ok(page.includes('1,636-line codebase with no tests'));
  assert.ok(page.includes('71 passing tests alongside a legacy Python backend still in the compose file'));
  assert.ok(page.includes('written one feature at a time, each decided in isolation with no memory of the previous commit'));
  assert.ok(page.includes('you end up with four currency formatters'));
  assert.ok(page.includes('a test suite that takes two hours to run is a different problem from a fact stored in four places'));
  assert.ok(page.includes('counting files changed over 90 days'));
  assert.ok(page.includes('does not say whether the product is good or whether anyone wants it; it says what the next change will cost'));
  assert.ok(page.includes('SlopCheck, free on a public repository with no account, sampling at most 40 files'));
});
