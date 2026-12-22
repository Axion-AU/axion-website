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
import { readFile } from 'node:fs/promises';
import { fetchPublishedInventory, comparePublishedInventory } from './emdash-published-inventory.mjs';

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
let inventoryVerified = false;

// Full discovery verification needs a source independent of the sitemap.
// Either use a read-only Subscriber PAT or a separately exported JSON array
// of canonical published paths. Never derive the manifest from this sitemap.
const inventoryArg = process.argv.indexOf('--inventory');
try {
  let expectedPaths;
  if (inventoryArg >= 0) {
    expectedPaths = JSON.parse(await readFile(process.argv[inventoryArg + 1], 'utf8'));
    if (!Array.isArray(expectedPaths) || !expectedPaths.every((path) =>
      typeof path === 'string' && /^\/(?:writing|policies)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) ||
      new Set(expectedPaths).size !== expectedPaths.length) {
      throw new Error('Invalid independent content inventory');
    }
  } else if (process.env.EMDASH_INVENTORY_PAT) {
    expectedPaths = await fetchPublishedInventory(base, process.env.EMDASH_INVENTORY_PAT);
  }
  if (expectedPaths) {
    const diff = comparePublishedInventory(expectedPaths, paths);
    for (const path of diff.missing) {
      failures++;
      console.error(`[FAIL] ${path}: published but missing from sitemap`);
    }
    for (const path of diff.unexpected) {
      failures++;
      console.error(`[FAIL] ${path}: sitemap path not in published inventory`);
    }
    inventoryVerified = diff.missing.length === 0 && diff.unexpected.length === 0;
    if (inventoryVerified) console.log(`Published inventory matches sitemap (${expectedPaths.length} CMS URLs).`);
  } else if (process.argv.includes('--require-inventory')) {
    throw new Error('EMDASH_INVENTORY_PAT or --inventory <manifest.json> is required');
  } else {
    console.warn('PARTIAL: no independent published inventory; sitemap completeness is not verified.');
  }
} catch (err) {
  failures++;
  console.error(`[FAIL] independent inventory: ${err.message}`);
}


// Discovery check (added 2026-12-15 after robots.txt advertised the old
// static sitemap-index, which missed new EmDash articles): follow the
// Sitemap: URLs in robots.txt — resolving sitemap indexes to their
// children — and assert every /writing/* path from the merged sitemap is
// present in the advertised set. Crawlers follow robots.txt, so an
// advertised sitemap that omits new articles is a real discovery gap even
// when /sitemap.xml itself is correct.
try {
  const robotsRes = await fetch(`${base}/robots.txt`);
  if (!robotsRes.ok) throw new Error(`HTTP ${robotsRes.status}`);
  const robots = await robotsRes.text();
  const advertisedUrls = [...robots.matchAll(/^Sitemap:\s*(\S+)/gm)].map((m) => m[1]);
  if (advertisedUrls.length === 0) throw new Error('no Sitemap: line in robots.txt');
  const advertisedPaths = new Set();
  const collect = async (url, depth) => {
    if (depth > 2) return;
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
    const doc = await res.text();
    const childLocs = [...doc.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (doc.includes('<sitemapindex')) {
      for (const child of childLocs) await collect(child, depth + 1);
    } else {
      for (const loc of childLocs) advertisedPaths.add(new URL(loc).pathname);
    }
  };
  for (const url of advertisedUrls) await collect(url, 0);
  const writingPaths = paths.filter((p) => p.startsWith('/writing/'));
  const missing = writingPaths.filter((p) => !advertisedPaths.has(p));
  for (const p of missing) {
    failures++;
    console.error(`[FAIL] ${p}: in merged sitemap but NOT in robots-advertised sitemap(s) ${advertisedUrls.join(', ')}`);
  }
  if (missing.length === 0) {
    console.log(`Robots discovery check passed: ${writingPaths.length} writing paths present in advertised sitemap(s).`);
  }
} catch (err) {
  failures++;
  console.error(`[FAIL] robots discovery check: ${err.message}`);
}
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
console.log(`Live URL verification passed: ${paths.length} URLs OK (writing pages: canonical + JSON-LD checked; independent completeness: ${inventoryVerified ? 'verified' : 'not verified'}).`);
