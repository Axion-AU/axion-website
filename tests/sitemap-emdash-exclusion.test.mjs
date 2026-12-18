import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const configSource = readFileSync(join(rootDir, 'astro.config.mjs'), 'utf8');

test('Astro sitemap excludes internal EmDash routes', () => {
  assert.ok(
    configSource.includes("!page.includes('/_emdash/')"),
    'sitemap filter must exclude /_emdash/ routes (they return 401 unauthenticated)',
  );
  assert.ok(
    configSource.includes("SITEMAP_EXCLUDE_PREFIXES = [\n  '/_emdash/',"),
    'static URL exclusion list must mirror the sitemap filter for /_emdash/',
  );
});
