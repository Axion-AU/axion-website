import type { APIRoute } from 'astro';
import { listWritingPosts } from '@/lib/emdash-writing';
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
// The Astro-generated /sitemap-index.xml continues to exist as a static
// asset for any previously submitted reference.
import staticUrls from '@/lib/generated-static-urls.json';

export const GET: APIRoute = async () => {
  const { posts } = await listWritingPosts();
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  // '/' and '/writing' are SSR (not in the prerendered set) but belong in
  // the sitemap; the homepage flipped to SSR for live latest-writing.
  for (const path of [...new Set([...(staticUrls as string[]), '/', '/writing'])]) {
    lines.push('  <url>', `    <loc>${escapeXml(new URL(path, site.url).href)}</loc>`, '  </url>');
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
  lines.push('</urlset>', '');
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
