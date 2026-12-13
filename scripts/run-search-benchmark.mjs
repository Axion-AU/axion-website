#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreBenchmarkResults } from './lib/search-benchmark-score.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const QUERIES_PATH = path.join(rootDir, 'benchmarks/search-retrieval/queries.json');
const REPORT_JSON_PATH = path.join(rootDir, 'benchmarks/search-retrieval/baseline-report.json');

const SEARCH_API_URL = 'https://search.axionventures.com.au/search';
const WELL_KNOWN_URL = 'https://axionventures.com.au/.well-known/search';
const MCP_URL = 'https://search.axionventures.com.au/mcp';
const SITE_HOME_URL = 'https://axionventures.com.au/';

async function probeAgentEndpoints() {
  const homeRes = await fetch(SITE_HOME_URL, { signal: AbortSignal.timeout(8000) });
  const homeHtml = await homeRes.text();
  const hasAgentEndpointMeta = /<meta[^>]+name=["']agent:endpoint["']/i.test(homeHtml);
  const hasAgentInstructionsMeta = /<meta[^>]+name=["']agent:instructions["']/i.test(homeHtml);

  const wellKnownDocRes = await fetch(WELL_KNOWN_URL, { signal: AbortSignal.timeout(8000) });
  const wellKnownDocText = await wellKnownDocRes.text();

  const wellKnownQueryRes = await fetch(
    `${WELL_KNOWN_URL}?q=${encodeURIComponent('SlopCheck pricing')}`,
    { signal: AbortSignal.timeout(8000) },
  );
  const wellKnownQueryText = await wellKnownQueryRes.text();

  const mcpInitRes = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'axion-search-benchmark', version: '1.0.0' },
      },
    }),
    signal: AbortSignal.timeout(8000),
  });
  const mcpInitText = await mcpInitRes.text();

  return {
    homeMetaStatus: homeRes.status,
    hasAgentEndpointMeta,
    hasAgentInstructionsMeta,
    wellKnownDocStatus: wellKnownDocRes.status,
    wellKnownDocContentType: wellKnownDocRes.headers.get('content-type'),
    wellKnownDocLength: wellKnownDocText.length,
    wellKnownQueryStatus: wellKnownQueryRes.status,
    wellKnownQueryHasSection: /^##\s+https?:\/\//m.test(wellKnownQueryText),
    mcpInitStatus: mcpInitRes.status,
    mcpServerIdentified: mcpInitText.includes('Cloudflare AI Search'),
  };
}

async function runQuery(entry) {
  const startedAt = performance.now();
  const res = await fetch(SEARCH_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      query: entry.query,
      max_num_results: 10,
    }),
    signal: AbortSignal.timeout(10000),
  });
  const latencyMs = Math.round(performance.now() - startedAt);
  if (!res.ok) {
    throw new Error(`Query "${entry.id}" failed with HTTP ${res.status}`);
  }
  const json = await res.json();
  return {
    id: entry.id,
    category: entry.category,
    query: entry.query,
    expectedCanonicalUrls: entry.expectedCanonicalUrls,
    latencyMs,
    chunks: json?.result?.chunks ?? [],
  };
}

async function main() {
  const queriesRaw = await fs.readFile(QUERIES_PATH, 'utf8');
  const queries = JSON.parse(queriesRaw);
  const endpoints = await probeAgentEndpoints();

  const records = [];
  for (const entry of queries) {
    records.push(await runQuery(entry));
  }

  const summary = scoreBenchmarkResults(records);
  const meanLatencyMs = Math.round(
    records.reduce((acc, r) => acc + r.latencyMs, 0) / Math.max(1, records.length),
  );

  const report = {
    generatedAt: new Date().toISOString(),
    instance: 'search-for-axion-au',
    endpoint: SEARCH_API_URL,
    endpoints,
    metrics: {
      ...summary,
      meanLatencyMs,
    },
  };

  await fs.writeFile(REPORT_JSON_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(
    JSON.stringify(
      {
        generatedAt: report.generatedAt,
        totalQueries: summary.totalQueries,
        top1Accuracy: summary.top1Accuracy,
        top3Accuracy: summary.top3Accuracy,
        top5Accuracy: summary.top5Accuracy,
        mrr: summary.mrr,
        meanTopScore: summary.meanTopScore,
        meanLatencyMs,
        freshness: summary.freshness,
        unintendedUrls: summary.unintendedUrls,
        endpoints,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
