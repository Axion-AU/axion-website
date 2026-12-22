import type { APIRoute } from 'astro';
import { listWritingPosts } from '@/lib/emdash-writing';
import { listPolicies } from '@/lib/emdash-policies';
import { site } from '@/data/site';

export const prerender = false;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Merged sitemap: EmDash serves its own /sitemap.xml index covering only
// EmDash collections, which would drop every prerendered page from search
// engines. This endpoint owns /sitemap.xml on the Axion site and merges:
//   - static pages: src/lib/generated-static-urls.json, written at build
//     time by the `static-urls-json` integration in astro.config.mjs
//   - writing posts: live from EmDash, with <lastmod> from the post date
//   - policies: live from EmDash, with <lastmod> from the entry update or review date
// A CMS failure for policies degrades to no policy entries rather than failing the whole sitemap.
// The Astro-generated /sitemap-index.xml continues to exist as a static
// asset for any previously submitted reference.
import staticUrls from '@/lib/generated-static-urls.json';

export const GET: APIRoute = async ({ cache }) => {
  const { posts } = await listWritingPosts();
  cache?.set({ tags: ['writing', 'policy'] });
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  // '/' , '/writing' and '/policies' are SSR (not in the prerendered set)
  // but belong in the sitemap. The homepage flipped to SSR for live
  // latest-writing; policies flipped for live EmDash policy content.
  const emitted = new Set<string>();
  for (const path of [...new Set([...(staticUrls as string[]), '/', '/writing', '/policies'])]) {
    const loc = new URL(path, site.url).href;
    if (emitted.has(loc)) continue;
    emitted.add(loc);
    lines.push('  <url>', `    <loc>${escapeXml(loc)}</loc>`, '  </url>');
  }
  for (const post of posts) {
    const url = `${site.url}/writing/${post.slug}`;
    lines.push(
      '  <url>',
      `    <loc>${escapeXml(url)}</loc>`,
      `    <lastmod>${post.date}</lastmod>`,
      '  </url>',
    );
  }
  try {
    const { policies } = await listPolicies();
    for (const policy of policies) {
      const url = `${site.url}/policies/${policy.slug}`;
      if (emitted.has(url)) continue;
      emitted.add(url);
      const lastmod = (policy.updatedAt ?? '').slice(0, 10) || policy.lastReviewedDate || policy.effectiveDate;
      lines.push('  <url>', `    <loc>${escapeXml(url)}</loc>`);
      if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
      lines.push('  </url>');
    }
  } catch {
    cache?.set(false);
    // Policy entries are additive. Static URLs above already cover the
    // index, and writing entries must survive a policies collection
    // problem (for example before the collection is created).
  }
  lines.push('</urlset>', '');
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
