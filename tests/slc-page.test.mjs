import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slc.astro', import.meta.url), 'utf8');

test('SLC page carries Article and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={slcJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('SLC FAQ answers stay grounded in the published framework page', () => {
  assert.ok(page.includes('Simple, Lovable, Complete'));
  assert.ok(page.includes('Jason Cohen'));
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('A$2,490'));
  assert.ok(page.includes('ex GST'));
  assert.ok(page.includes('id="slc-faq-heading"'));
});

test('SLC retains full-width oversized typographic chapters and linked principle navigation', () => {
  for (const principle of ['simple', 'lovable', 'complete']) {
    assert.ok(page.includes('id="' + principle + '"'));
    assert.ok(page.includes('href="#' + principle + '"'));
    assert.ok(page.includes('slc-chapter-title--' + principle));
  }
  assert.ok(page.includes('15vw, 14rem'));
  assert.ok(page.includes('10vw, 10rem'));
  assert.ok(page.includes('prefers-reduced-motion: no-preference'));
});

test('shared motion is progressive, lifecycle-aware, and respects reduced motion', () => {
  const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  const motion = readFileSync(new URL('../src/components/SiteMotion.astro', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8');
  assert.ok(layout.includes('<SiteMotion />'));
  assert.match(motion, /import\s*\{\s*animate, hover, inView, scroll, stagger\s*\}\s*from 'motion'/);
  assert.ok(motion.includes('inView(target'));
  assert.ok(motion.includes('clipPath:'));
  assert.ok(motion.includes('stagger('));
  assert.ok(motion.includes('scroll(animation)'));
  assert.ok(motion.includes('animation.cancel()'));
  assert.ok(motion.includes('originals.clear()'));
  assert.ok(motion.includes('astro:before-swap'));
  assert.ok(motion.includes('astro:page-load'));
  assert.ok(motion.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('details::details-content'));
  assert.ok(!css.includes('opacity: 0; translate:'), 'content must not depend on a reveal to become visible');
});

test('Motion is a direct dependency using the existing locked package version', () => {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
  assert.equal(manifest.dependencies.motion, lock.packages[''].dependencies.motion);
  assert.equal(manifest.dependencies.motion, lock.packages['node_modules/motion'].version);
  assert.ok(page.includes('data-slc-progress'));
});
