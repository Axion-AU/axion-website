import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/blog.astro', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const embedUrl = 'https://prod-api-holo-ai.fly.dev/public/seo/embed/faf2bfdb-8c1e-459f-a871-8b890e50de78.js';

test('/blog is a prerendered page that hosts the Holo blog embed exactly once', () => {
  assert.ok(page.includes('export const prerender = true;'));
  assert.ok(page.includes('<div id="holo-blog"></div>'));
  assert.ok(page.includes(`src="${embedUrl}"`));
  assert.equal(page.split(embedUrl).length - 1, 1, 'embed script must appear exactly once');
});

test('/blog re-runs the Holo embed after ClientRouter navigation and lets Holo own the canonical', () => {
  assert.ok(page.includes('is:inline'), 'external embed script must stay inline, not bundled');
  assert.ok(page.includes('data-astro-rerun'), 'embed must rerun on repeat ClientRouter visits');
  assert.ok(page.includes('defer'), 'embed script keeps the defer attribute from the snippet');
  assert.ok(page.includes('includeCanonical={false}'), 'Holo injects the per-post canonical');
  assert.ok(layout.includes('includeCanonical = true'), 'static canonical stays the default for other pages');
  assert.ok(layout.includes('{includeCanonical && <link rel="canonical" href={canonical} />}'));
  assert.ok(page.includes("breadcrumbs={[{ name: 'Blog', href: '/blog' }]}"));
});
