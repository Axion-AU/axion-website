import type { APIRoute } from 'astro';
import { listWritingPosts } from '@/lib/emdash-writing';
import { site } from '@/data/site';

export const prerender = false;

type FeedEntry = {
  title: string;
  url: string;
  description: string;
  category: string;
  date: string;
};

const researchStudies: FeedEntry[] = [
  {
    title: 'Crawler requests to axionventures.com.au, counted weekly',
    url: `${site.url}/research/ai-crawler-census`,
    description:
      'Cloudflare edge counts of crawler requests to axionventures.com.au, with a dashboard snapshot, weekly series, dataset and method.',
    category: 'Research',
    date: '2026-12-13',
  },
  {
    title: 'Repositories with agent instructions are twice as likely to have CI and tests',
    url: `${site.url}/research/agent-ready-repositories`,
    description:
      'Census of 200 new, popular public GitHub repositories examining AGENTS.md and CLAUDE.md adoption alongside CI workflows and root test directories.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'Agent instructions by language: TypeScript leads adoption, Rust leads paired files',
    url: `${site.url}/research/agent-ready-repositories-by-language`,
    description:
      'Language breakdown of the 200-repository census across TypeScript, Rust, Go, and Python.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'Agent instruction files by stars: more popular repositories, same habits',
    url: `${site.url}/research/agent-ready-repositories-by-stars`,
    description:
      'Within-language star-half breakdown showing CI-and-test adoption holds in both lower-star and upper-star halves.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'AGENTS.md, CLAUDE.md, both or neither: what sits alongside each',
    url: `${site.url}/research/agents-md-vs-claude-md`,
    description:
      'Comparison of CI workflows, root test directories, and maintenance signals by instruction file type across 200 repositories.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'How strong are GitHub merge gates in popular open-source projects?',
    url: `${site.url}/research/mergegate-merge-protections`,
    description:
      'Analysis of 1,605 GitHub Actions workflows and public rulesets across the 100 most-starred active repositories.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'Merge-gate patterns, one by one and stacked in the same projects',
    url: `${site.url}/research/mergegate-patterns`,
    description:
      'Per-pattern breakdown of path-filtered workflows, conditional jobs, skipped summary gates, and duplicate checks in 100 GitHub projects.',
    category: 'Research',
    date: '2026-12-12',
  },
  {
    title: 'Melton transport accessibility scores',
    url: `${site.url}/research/melton-transport-accessibility-scores`,
    description:
      'December 2026 accessibility scores (0–100) for 9 rail stations and 11 Melton local government area (LGA) bus routes from Public Transport Victoria General Transit Feed Specification (GTFS) timetables.',
    category: 'Research',
    date: '2026-12-10',
  },
  {
    title: 'What goes wrong in AI-built code: fault index',
    url: `${site.url}/research/ai-built-code-fault-index`,
    description:
      'Ten structural and reliability faults to check in AI-assisted code, with practical checks and scope limits.',
    category: 'Research',
    date: '2026-12-06',
  },
];



function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ cache }) => {
  const { posts } = await listWritingPosts();
  cache?.set({ tags: ['writing'] });
  const allEntries: FeedEntry[] = [
    ...posts.map((post) => ({
      title: post.title,
      url: `${site.url}/writing/${post.slug}`,
      description: post.description,
      category: post.category,
      date: post.date,
    })),
    ...researchStudies,
  ].sort((a, b) => (a.date === b.date ? a.url.localeCompare(b.url) : a.date < b.date ? 1 : -1));

  const items = allEntries
    .map((entry) => {
      const pubDate = new Date(`${entry.date}T00:00:00Z`).toUTCString();
      return [
        '    <item>',
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${entry.url}</link>`,
        `      <guid isPermaLink="true">${entry.url}</guid>`,
        `      <description>${escapeXml(entry.description)}</description>`,
        `      <category>${escapeXml(entry.category)}</category>`,
        `      <pubDate>${pubDate}</pubDate>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(site.legalName)} research and articles</title>`,
    `    <link>${site.url}/writing</link>`,
    '    <description>Original research, benchmarks and technical notes from Axion Ventures in Melbourne.</description>',
    '    <language>en-AU</language>',
    `    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
