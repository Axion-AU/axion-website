#!/usr/bin/env node
/**
 * Deploy the staging Worker (axion-ventures-staging) from the adapter-14
 * generated config. Why this exists (learned the hard way, 2026-12-15):
 *
 * - `wrangler deploy --env staging` with an `env` block deployed the
 *   TOP-LEVEL (production) config. The env block was removed from
 *   wrangler.jsonc so this cannot recur silently.
 * - Deploying a hand-written config with `main: ./src/worker.ts` fails:
 *   wrangler cannot bundle Astro/EmDash virtual modules
 *   (virtual:emdash/config, astro:content). The deployable entry is the
 *   generated dist/server/entry.mjs (which contains EmDashWorker +
 *   scheduled handler); @astrojs/cloudflare v14 generates
 *   dist/server/wrangler.json from the root wrangler.jsonc at build time.
 *
 * So: build first (with EMDASH_SITE_URL=https://axion-ventures-staging.finneh.workers.dev),
 * then this script patches the generated config to staging resources and
 * deploys it explicitly. Production deploy remains plain `wrangler deploy`
 * (generated config from the root wrangler.jsonc) — see docs/emdash-integration.md.
 *
 * Auth: uses CLOUDFLARE_API_TOKEN if set, else the existing axion-cf OAuth
 * token at ~/.config/cloudflare/config/default.json (value never printed).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const generatedPath = resolve(root, 'dist/server/wrangler.json');
if (!existsSync(generatedPath)) {
  console.error('dist/server/wrangler.json missing — run `npm run build` first.');
  process.exit(1);
}

const config = JSON.parse(readFileSync(generatedPath, 'utf8'));
config.name = 'axion-ventures-staging';
delete config.env;
config.d1_databases = [
  {
    binding: 'DB',
    database_name: 'axion-emdash-staging',
    database_id: '9373addb-f282-4f0b-8461-5128a6430fec',
  },
];
config.r2_buckets = [{ binding: 'MEDIA', bucket_name: 'axion-emdash-staging-media' }];
config.kv_namespaces = [{ binding: 'SESSION', id: '928d7064740246e1b02177db8b5109e0' }];
// The generated config now carries a previews section (prod IDs, for
// Workers Builds previews). Point it at staging too so a stray
// `wrangler preview` against this config can never bind prod resources.
if (config.previews && typeof config.previews === 'object') {
  config.previews.kv_namespaces = config.kv_namespaces;
  config.previews.d1_databases = config.d1_databases;
  config.previews.r2_buckets = config.r2_buckets;
}

const outPath = resolve(root, 'dist/server/wrangler.staging.json');
writeFileSync(outPath, JSON.stringify(config, null, 2), 'utf8');
console.log(`Wrote ${outPath} (worker axion-ventures-staging)`);

const env = { ...process.env };
if (!env.CLOUDFLARE_API_TOKEN) {
  const cfConfig = resolve(process.env.HOME ?? '', '.config/cloudflare/config/default.json');
  env.CLOUDFLARE_API_TOKEN = JSON.parse(readFileSync(cfConfig, 'utf8')).oauth_token;
}

const result = spawnSync(
  'npx',
  ['wrangler', 'deploy', '-c', 'dist/server/wrangler.staging.json'],
  { cwd: root, env, stdio: 'inherit' },
);
process.exit(result.status ?? 1);
