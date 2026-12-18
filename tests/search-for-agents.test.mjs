import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  classifySection,
  cleanSnippet,
  isDisallowedSearchPath,
  normalizeSearchQuery,
  transformSearchResponse,
} from '../src/lib/search/sanitize.ts';
import { sanitizeQueryForAnalytics } from '../src/lib/search/analytics.ts';
import { checkSearchRateLimit, resetSearchRateLimits } from '../src/lib/search/rate-limit.ts';
import { scoreBenchmarkResults } from '../scripts/lib/search-benchmark-score.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

test('normalizeSearchQuery enforces trimmed min/max length bounds', () => {
  assert.deepEqual(normalizeSearchQuery('  ai  '), {
    ok: false,
    error: 'Enter at least 3 characters.',
  });
  assert.deepEqual(normalizeSearchQuery('a'.repeat(161)), {
    ok: false,
    error: 'Keep queries under 160 characters.',
  });
  assert.deepEqual(normalizeSearchQuery('  SlopCheck   pricing  '), {
    ok: true,
    query: 'SlopCheck pricing',
  });
});

test('cleanSnippet strips embedded JSON-LD code blocks and markdown syntax', () => {
  const raw = [
    '## AI prototype rescue\n\nFive-day engineering sprint for A$2,490 ex GST.',
    '```json\n{"@context":"https://schema.org","@type":"Service"}\n```',
  ].join('\n\n');
  const snippet = cleanSnippet(raw, 'Fallback description');
  assert.ok(!snippet.includes('@context'), 'snippet must strip JSON-LD blocks');
  assert.ok(!snippet.includes('```'), 'snippet must strip code fence backticks');
  assert.match(snippet, /Five-day engineering sprint for A\$2,490 ex GST\./);

  const fallbackUsed = cleanSnippet('```json\n{"@context":"https://schema.org"}\n```', 'Fixed-scope security and launch review.');
  assert.equal(fallbackUsed, 'Fixed-scope security and launch review.');
});

test('transformSearchResponse filters transactional routes, raw assets, and deduplicates by URL', () => {
  const payload = {
    success: true,
    result: {
      chunks: [
        {
          score: 0.99,
          text: 'Confirmation link sent.',
          item: {
            key: 'https://axionventures.com.au/newsletter/check-your-email',
            timestamp: 1796558940000,
            metadata: { title: 'Check your email | Axion Ventures' },
          },
        },
        {
          score: 0.95,
          text: 'id,stars,agent_file',
          item: {
            key: 'https://axionventures.com.au/research/agent-ready-repositories-2026.json',
            timestamp: 1796558940000,
            metadata: { title: 'Dataset JSON' },
          },
        },
        {
          score: 0.91,
          text: 'Higher-scoring chunk for prototype rescue pricing at A$2,490 ex GST.',
          item: {
            key: 'https://axionventures.com.au/prototype-rescue',
            timestamp: 1796558940000,
            metadata: { title: 'AI Prototype Rescue | Axion Ventures' },
          },
        },
        {
          score: 0.71,
          text: 'Lower-scoring duplicate chunk for prototype rescue.',
          item: {
            key: 'https://axionventures.com.au/prototype-rescue.html',
            timestamp: 1796558940000,
            metadata: { title: 'AI Prototype Rescue | Axion Ventures' },
          },
        },
      ],
    },
  };

  const results = transformSearchResponse(payload, 6);
  assert.equal(results.length, 1);
  assert.equal(results[0].path, '/prototype-rescue');
  assert.equal(results[0].title, 'AI Prototype Rescue');
  assert.equal(results[0].section, 'Services');
  assert.equal(results[0].score, 0.91);
});

test('classifySection maps Axion routes to clean section labels and identifies disallowed paths', () => {
  assert.equal(classifySection('/assure'), 'Assure');
  assert.equal(classifySection('/adm-check'), 'Tools');
  assert.equal(classifySection('/agents'), 'Agents');
  assert.equal(classifySection('/research/mergegate-patterns'), 'Research');
  assert.equal(isDisallowedSearchPath('/newsletter/confirm'), true);
  assert.equal(isDisallowedSearchPath('/contact/thanks'), true);
  assert.equal(isDisallowedSearchPath('/.well-known/search'), false);
});

test('sanitizeQueryForAnalytics masks email addresses, URLs, and long numeric sequences', () => {
  const rawInput = 'Contact john@example.com or 0412345678 about https://evil.test pricing';
  const scrubbed = sanitizeQueryForAnalytics(rawInput);
  assert.equal(scrubbed.query_redacted, 'contact [email] or [number] about [url] pricing');
  assert.equal(scrubbed.query_length, rawInput.length);

  const onlyPii = sanitizeQueryForAnalytics('owner@company.com.au');
  assert.equal(onlyPii.query_redacted, undefined);
});

test('checkSearchRateLimit enforces per-IP sliding window limits cleanly', () => {
  resetSearchRateLimits();
  const base = 1_000_000;
  for (let i = 0; i < 12; i += 1) {
    assert.equal(checkSearchRateLimit('198.51.100.1', base + i * 10).allowed, true);
  }
  const blocked = checkSearchRateLimit('198.51.100.1', base + 200);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 59);
  assert.equal(checkSearchRateLimit('198.51.100.1', base + 60_500).allowed, true);
});

test('scoreBenchmarkResults deterministically scores accuracy, MRR, freshness, and disallowed leakage', () => {
  const summary = scoreBenchmarkResults(
    [
      {
        id: 'q1',
        category: 'Services',
        query: 'prototype rescue',
        expectedCanonicalUrls: ['https://axionventures.com.au/prototype-rescue'],
        chunks: [
          { score: 0.9, item: { key: 'https://axionventures.com.au/prototype-rescue', timestamp: 1796558940000 } },
        ],
      },
      {
        id: 'q2',
        category: 'Assure',
        query: 'slopcheck price',
        expectedCanonicalUrls: ['https://axionventures.com.au/slopcheck'],
        chunks: [
          { score: 0.8, item: { key: 'https://axionventures.com.au/assure', timestamp: 1796558940000 } },
          { score: 0.7, item: { key: 'https://axionventures.com.au/slopcheck', timestamp: 1796558940000 } },
          { score: 0.2, item: { key: 'https://axionventures.com.au/contact/thanks', timestamp: 1796558940000 } },
        ],
      },
    ],
    1796558940000 + 3_600_000,
  );

  assert.equal(summary.top1Accuracy, 0.5);
  assert.equal(summary.top3Accuracy, 1);
  assert.equal(summary.mrr, 0.75);
  assert.equal(summary.meanTopScore, 0.85);
  assert.equal(summary.freshness.maxAgeHours, 1);
  assert.deepEqual(summary.unintendedUrls, ['https://axionventures.com.au/contact/thanks']);
});

test('Search for Agents wiring: Header triggers, Footer link, /agents page, robots.txt, and llms.txt', () => {
  const header = fs.readFileSync(path.join(root, 'src/components/Header.astro'), 'utf8');
  assert.ok(header.includes('data-search-open="desktop_nav"'));
  assert.ok(header.includes('data-search-open="mobile_nav"'));
  assert.ok(header.includes('data-search-kbd'));

  const footer = fs.readFileSync(path.join(root, 'src/components/Footer.astro'), 'utf8');
  assert.ok(footer.includes('href="/agents"'));

  const llms = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
  assert.ok(llms.includes('/.well-known/search'));
  assert.ok(llms.includes('https://search.axionventures.com.au/search'));
  assert.ok(llms.includes('https://search.axionventures.com.au/mcp'));
  assert.ok(llms.includes('https://axionventures.com.au/agents'));

  const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /contact/thanks'));
  assert.ok(robots.includes('Disallow: /newsletter/confirm'));
  assert.ok(robots.includes('Disallow: /writing/tradie-redesign-snapshots/'));

  const distAgents = path.join(root, 'dist/client/agents.html');
  if (fs.existsSync(distAgents)) {
    const html = fs.readFileSync(distAgents, 'utf8');
    assert.ok(html.includes('search.axionventures.com.au/mcp'));
    assert.ok(html.includes('/.well-known/search'));
  }

  const distSitemap = path.join(root, 'dist/client/sitemap-0.xml');
  if (fs.existsSync(distSitemap)) {
    const sitemap = fs.readFileSync(distSitemap, 'utf8');
    assert.ok(sitemap.includes('/agents'));
    assert.ok(!sitemap.includes('/newsletter/confirmed'));
    assert.ok(!sitemap.includes('/contact/thanks'));
    assert.ok(!sitemap.includes('/_emdash/'));
  }
});
