import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import emdash from 'emdash/astro';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Records the prerendered URL set at build time so the merged SSR sitemap
// (src/pages/sitemap.xml.ts) cannot drift from the static routes. Mirrors
// the @astrojs/sitemap filter below.
const SITEMAP_EXCLUDE_PREFIXES = [
  '/_emdash/',
  '/contact/thanks',
  '/404',
  '/newsletter/confirm',
  '/newsletter/check-your-email',
  '/newsletter/link-expired',
  '/newsletter/problem',
  '/newsletter/unsubscribed',
  '/writing/tradie-redesign-snapshots/',
  '/_emdash/',
];
function staticUrlsJson() {
  return {
    name: 'axion-static-urls-json',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const urls = [];
        const walk = (d) => {
          for (const entry of readdirSync(d, { withFileTypes: true })) {
            const full = join(d, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.html')) {
              let url = `/${relative(root, full).split(/\\/).join('/')}`;
              url = url.replace(/\.html$/, '').replace(/\/index$/, '/');
              if (url.length > 1 && url.endsWith('/')) url = url.slice(0, -1);
              if (!SITEMAP_EXCLUDE_PREFIXES.some((p) => url.startsWith(p))) urls.push(url);
            }
          }
        };
        walk(root);
        urls.sort();
        const out = new URL('./src/lib/generated-static-urls.json', import.meta.url);
        writeFileSync(out, `${JSON.stringify(urls, null, 2)}\n`, 'utf8');
      },
    },
  };
}

export default defineConfig({
  site: 'https://axionventures.com.au',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  // EmDash requires server output: admin, API and live content are served at
  // runtime (docs.emdashcms.com/concepts/architecture). Existing pages opt
  // back into static rendering with `export const prerender = true`; only
  // writing routes and server endpoints render per-request.
  output: 'server',
  // Workers Free allows 10 ms CPU per invocation (T-136: post-EmDash SSR
  // measured p50 above that and returned Cloudflare 1102 under load).
  // Serve anonymous GETs from Cloudflare's edge cache so repeat views skip
  // SSR; EmDash's cacheHint (passed via Astro.cache.set in the routes) is
  // folded into Cache-Tag for tag-based purge. Content changes surface
  // within maxAge. The long SWR window keeps serving the last good cached
  // response while a background revalidation retries an SSR pass that can
  // exceed the Workers Free 10 ms CPU limit (observed 503s on writing routes
  // when the short 600s window lapsed). maxAge still bounds normal freshness.
  cache: { provider: cacheCloudflare() },
  routeRules: {
    '/writing': { maxAge: 1800, swr: 86400 },
    '/writing/[slug]': { maxAge: 3600, swr: 86400 },
    '/policies': { maxAge: 86400, swr: 600 },
    '/policies/[slug]': { maxAge: 86400, swr: 600 },
    '/sitemap.xml': { maxAge: 1800, swr: 86400 },
    '/rss.xml': { maxAge: 1800, swr: 86400 },
  },
  // 'compile' leaves the IMAGES binding out, which breaks EmDash media
  // transforms; the binding service is the documented EmDash pairing.
  adapter: cloudflare({ imageService: 'cloudflare-binding' }),
  // Sessions: no explicit driver. The Cloudflare adapter defaults to KV
  // (SESSION binding); the previous memory driver would not persist EmDash
  // sign-ins across isolates.
  integrations: [
    staticUrlsJson(),
    mdx(),
    react(),
    emdash({
      // Public origin for EmDash-generated URLs (sitemap/robots/MCP/previews).
      // Production builds (Workers Builds, no env override) default to the
      // canonical origin; staging builds override via EMDASH_SITE_URL.
      siteUrl: process.env.EMDASH_SITE_URL ?? 'https://axionventures.com.au',
      database: d1({ binding: 'DB' }),
      storage: r2({ binding: 'MEDIA' }),
    }),
    sitemap({
      filter: (page) =>
        !page.includes('/_emdash/') &&
        !page.includes('/contact/thanks') &&
        !page.includes('/404') &&
        !page.includes('/rss.xml') &&
        !page.includes('/newsletter/confirm') &&
        !page.includes('/newsletter/check-your-email') &&
        !page.includes('/newsletter/link-expired') &&
        !page.includes('/newsletter/problem') &&
        !page.includes('/newsletter/unsubscribed') &&
        !page.includes('/writing/tradie-redesign-snapshots/') &&
        !page.includes('/_emdash/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // T-136: anonymous public pages bypass EmDash's request middleware.
    // Public data is read directly from D1 with field projection; admin,
    // preview and editor requests keep the unmodified EmDash middleware.
    resolve: {
      alias: {
        'emdash/middleware': fileURLToPath(
          new URL('./src/lib/emdash-middleware-gate.ts', import.meta.url),
        ),
      },
    },
    environments: {
      ssr: {
        optimizeDeps: {
          include: ['@astrojs/internal-helpers > picomatch'],
        },
      },
    },
  },
  redirects: {
    '/approach': { destination: '/about', status: 301 },
    '/culture': { destination: '/about', status: 301 },
    '/team': { destination: '/about', status: 301 },
    '/collaborate': { destination: '/contact?topic=partnership', status: 301 },
    '/privacy': { destination: '/policies/privacy', status: 301 },
    '/ventures/policrm': { destination: '/work/archive', status: 301 },
    '/work/engage': { destination: '/work/fusion-engage', status: 301 },
    '/work/signal': { destination: '/work/fusion-signal', status: 301 },
    '/ventures/sparc': { destination: '/work', status: 301 },
    '/deslop': { destination: '/slopcheck', status: 301 },
    '/fde': { destination: '/services', status: 301 },
    '/after-the-cut': { destination: '/ventures/munchrun', status: 301 },
    // '/sitemap.xml' redirect removed: EmDash serves /sitemap.xml itself.
    // Staging must verify the merged sitemap story before promotion (see
    // docs/emdash-integration.md). The Astro-generated /sitemap-index.xml
    // for prerendered pages is unaffected.
    '/writing/blind-ai-prompting-vs-software-engineering-ten-site-redesign': {
      destination: '/writing/what-makes-an-effective-small-business-website',
      status: 301,
    },
    // Consolidated into the evolving 210-website audit record (2026-12-17).
    '/writing/unreachable-websites-recheck-44-domains': {
      destination: '/writing/210-business-website-pilot-audit-december-2026',
      status: 301,
    },
    '/writing/timeouts-recovered-403-dns-persisted': {
      destination: '/writing/210-business-website-pilot-audit-december-2026',
      status: 301,
    },
  },
});
