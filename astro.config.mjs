import { defineConfig, sessionDrivers } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { posts } from './src/data/writing/index.ts';

const writingLastmod = new Map(
  posts.map((post) => [`https://axionventures.com.au/writing/${post.slug}`, post.date]),
);

export default defineConfig({
  site: 'https://axionventures.com.au',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  output: 'static',
  adapter: cloudflare({ imageService: 'compile' }),
  session: {
    driver: sessionDrivers.memory(),
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) =>
        !page.includes('/contact/thanks') &&
        !page.includes('/404') &&
        !page.includes('/rss.xml') &&
        !page.includes('/newsletter/confirm') &&
        !page.includes('/newsletter/check-your-email') &&
        !page.includes('/newsletter/link-expired') &&
        !page.includes('/newsletter/problem') &&
        !page.includes('/newsletter/unsubscribed') &&
        !page.includes('/writing/tradie-redesign-snapshots/'),
      serialize: (item) => {
        const lastmod = writingLastmod.get(item.url.replace(/\/$/, ''));
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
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
    '/sitemap.xml': { destination: '/sitemap-index.xml', status: 301 },
    '/writing/blind-ai-prompting-vs-software-engineering-ten-site-redesign': {
      destination: '/writing/what-makes-an-effective-small-business-website',
      status: 301,
    },
  },
});
