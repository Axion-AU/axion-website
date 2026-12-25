import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/blog.astro', import.meta.url), 'utf8');
const embedUrl = 'https://prod-api-holo-ai.fly.dev/public/seo/embed/faf2bfdb-8c1e-459f-a871-8b890e50de78.js';

test('/blog is a prerendered page that hosts the Holo blog embed', () => {
  assert.ok(page.includes('export const prerender = true;'));
  assert.ok(page.includes('<div id="holo-blog"></div>'));
  assert.ok(page.includes(`src="${embedUrl}"`));
  assert.equal(page.split(embedUrl).length - 1, 1, 'embed script must appear exactly once');
  assert.ok(page.includes('is:inline'), 'external embed script must stay inline, not bundled');
  assert.ok(page.includes("breadcrumbs={[{ name: 'Blog', href: '/blog' }]}"));
  assert.ok(page.includes("url: `${site.url}/blog`"));
});
