import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');

test('Vibe-checklist article carries FAQPage schema scoped to its slug', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes("post.slug === 'vibe-coded-app-production-readiness-checklist'"), 'FAQ must be slug-scoped');
  assert.ok(page.includes('[articleJsonLd, faqJsonLd]'), 'existing Article schema must be preserved alongside FAQPage');
  assert.ok(page.includes('id="vibe-checklist-faq-heading"'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Vibe-checklist FAQ answers stay grounded in the published article', () => {
  assert.ok(page.includes('shipping apps built with Lovable, Bolt, Replit or Cursor'));
  assert.ok(page.includes('prefixed with VITE_ or NEXT_PUBLIC_'));
  assert.ok(page.includes('ships in the public JavaScript bundle'));
  assert.ok(page.includes('Row-Level Security (RLS) or Firestore rules'));
  assert.ok(page.includes('deny unauthenticated reads and cross-tenant writes'));
  assert.ok(page.includes('signature verification, idempotency on duplicate retries'));
  assert.ok(page.includes('instead of infinite loading spinners or unhandled exceptions'));
  assert.ok(page.includes('every public POST endpoint alongside browser form controls'));
  assert.ok(page.includes('one package manager lockfile committed'));
  assert.ok(page.includes('if a key was committed, rotate it'));
  assert.ok(page.includes('echoes success or skips failing assertions gives false confidence'));
  assert.ok(page.includes('core data model is sound, user workflows work'));
  assert.ok(page.includes('cannot represent real business rules'));
  assert.ok(page.includes('waste months rebuilding edge cases the existing app already handles'));
  assert.ok(page.includes('do not replace runtime testing against real accounts, load testing or a formal penetration test'));
  assert.ok(page.includes('run SlopCheck free on a public GitHub repository or local private ZIP archive first'));
});
