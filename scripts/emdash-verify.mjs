#!/usr/bin/env node
/**
 * Live verification for an EmDash-integrated deployment (staging or prod).
 *
 * Fetches the merged /sitemap.xml, then checks every listed URL path on
 * the target origin returns HTTP 200, and every /writing/* page carries a
 * canonical link matching its path plus parseable JSON-LD. This is the
 * post-publish evidence step in docs/emdash-integration.md and the live
 * counterpart to the build-time built-site gate (which cannot see SSR
 * routes in dist).
 *
 * Usage: node scripts/emdash-verify.mjs <baseUrl>
 *   e.g. node scripts/emdash-verify.mjs https://axion-ventures-staging.finneh.workers.dev
 */
const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!base) {
  console.error('Usage: node scripts/emdash-verify.mjs <baseUrl>');
  process.exit(2);
}

const sitemapRes = await fetch(`${base}/sitemap.xml`);
if (!sitemapRes.ok) {
  console.error(`GET /sitemap.xml -> HTTP ${sitemapRes.status}`);
  process.exit(1);
}
const sitemap = await sitemapRes.text();
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const paths = [...new Set(locs.map((u) => new URL(u).pathname))].sort();
console.log(`Merged sitemap: ${paths.length} unique paths on ${base}`);

let failures = 0;
for (const path of paths) {
  const url = `${base}${path}`;
  let res;
  try {
    res = await fetch(url, { redirect: 'follow' });
  } catch (err) {
    failures++;
    console.error(`[FAIL] ${path}: fetch error ${err.message}`);
    continue;
  }
  if (!res.ok) {
    failures++;
    console.error(`[FAIL] ${path}: HTTP ${res.status}`);
    continue;
  }
  if (path.startsWith('/writing/')) {
    const html = await res.text();
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical || new URL(canonical).pathname !== path) {
      failures++;
      console.error(`[FAIL] ${path}: canonical mismatch (${canonical ?? 'missing'})`);
      continue;
    }
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let parsed = 0;
    for (const b of blocks) {
      try {
        JSON.parse(b[1]);
        parsed++;
      } catch {
        failures++;
        console.error(`[FAIL] ${path}: unparseable JSON-LD block`);
      }
    }
    if (parsed === 0) {
      failures++;
      console.error(`[FAIL] ${path}: no JSON-LD blocks`);
    }
  }
}

if (failures > 0) {
  console.error(`Live verification FAILED: ${failures} failure(s).`);
  process.exit(1);
}
console.log(`Live verification passed: ${paths.length} URLs OK (writing pages: canonical + JSON-LD checked).`);
