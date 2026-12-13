# Cloudflare Search for Agents Baseline & Cost/Quality Review

Captured: `2026-12-13T11:39:26Z`
Instance: `search-for-axion-au` (`https://search.axionventures.com.au`)
Discovery endpoint: `https://axionventures.com.au/.well-known/search`
Raw benchmark output: [benchmarks/search-retrieval/baseline-report.json](../../benchmarks/search-retrieval/baseline-report.json)

## 1. Verified Live Discovery & Agent Endpoints

All Cloudflare Search for Agents capabilities were verified directly against production prior to UI integration:

| Check | Endpoint / Method | Observed Response |
|---|---|---|
| HTML `<head>` discovery tags | `GET https://axionventures.com.au/` | `200`, injects `agent:instructions`, `agent:endpoint`, `agent:method`, `agent:documentation` |
| Well-known markdown docs & search | `GET https://axionventures.com.au/.well-known/search?q=SlopCheck+pricing` | `200` (`text/markdown; charset=utf-8`), returns scored `## <url> (score: <n>)` excerpts |
| Public JSON retrieval API | `POST https://search.axionventures.com.au/search` | `200` (`application/json`), hybrid vector + keyword retrieval (`rrf` fusion) |
| Model Context Protocol (MCP) | `POST https://search.axionventures.com.au/mcp` | `200` (`text/event-stream`), MCP `2025-03-26`, `Cloudflare AI Search`, `query_rewrite` & `reranking` disabled |

## 2. Retrieval Benchmark Baseline (24 Commercial Queries)

Scored deterministically via `npm run qa:search:benchmark` across 24 buyer and research queries spanning Services, Assure, Tools, Work, Ventures, Research, Writing, Policies, and Company pages:

- **Total queries:** `24`
- **Top-1 accuracy:** `0.625` (`15 / 24`)
- **Top-3 accuracy:** `0.792` (`19 / 24`)
- **Top-5 accuracy:** `0.833` (`20 / 24`)
- **Mean Reciprocal Rank (MRR):** `0.703`
- **Mean top relevance score:** `0.819`
- **Mean upstream latency:** `2,220 ms`
- **Indexed content freshness window:** oldest chunk `2026-12-04T11:26:00.000Z` (`216.2` hours old at run time), newest chunk `2026-12-12T14:14:00.000Z`
- **Unintended disallowed URLs surfaced:** `0` across all top results (`[]`)

### Key Misses & Optimization Findings for SEO / AEO / GEO

1. **Unindexed or under-ranked PR #170 pages (`rank=null` on 4 of 24 queries):** Queries targeting `/adm-check`, `/bundlebound`, `/forecourt-receipt-check`, and `/transport-accessibility-report` did not return those canonical URLs in the top 10 chunks yet (`tools-adm-privacy`, `tools-bundlebound-finqa`, `tools-forecourt-receipt`, `tools-transport-report`), returning older pages (`/slopcheck`, `/tender-check`, `/ventures/tie`) instead. This reflects crawl freshness lag (oldest indexed chunk dated 4 December 2026) and weaker semantic separation from overlapping tool cards.
2. **Legacy 301 redirect in index:** Query `company-abn-contact` returned `https://axionventures.com.au/collaborate` at rank 1 ahead of `/about` (`rank=2`), even though `/collaborate` 301-redirects to `/contact?topic=partnership`. The same-origin proxy normalises keys cleanly, and submitting an updated sitemap after deploy will help Cloudflare re-index canonical targets.
3. **JSON-LD blocks embedded inside crawler chunks:** Raw chunks returned by `https://search.axionventures.com.au/search` frequently append full `<script type="application/ld+json">` schema payloads wrapped in fenced ```` ```json ```` blocks. Showing raw chunks directly to humans leaks schema markup; `src/lib/search/sanitize.ts` strips fenced code blocks and falls back to `metadata.description` when prose is short.
4. **No unverified external AI visibility claim:** This benchmark measures internal Cloudflare `search-for-axion-au` hybrid index retrieval and site endpoint correctness. It does not claim improved citation rates or visibility inside third-party AI assistants without separate external measurement.

## 3. Pricing, Quotas & Abuse Controls (Zero Additional Spend)

Per Cloudflare AI Search limits and pricing effective 1 December 2026:

- **Monthly free allotment per account:** `1,000` semantic/hybrid queries, `1,000` full-text queries, `5M` ingestion tokens, and `10 GB-month` storage. Overages cost `$0.75 / 1,000` semantic queries, `$0.10 / 1,000` full-text queries, `$0.75 / 1M` ingestion tokens, and `$2.00 / GB-month` storage.
- **No generative chat calls:** Both `src/pages/api/search.ts` and the public MCP schema leave `query_rewrite` and generative synthesis off (`POST /search` retrieval only), avoiding extra model inference calls or AI Gateway token charges.
- **Same-origin defense & caching implemented in code:**
  - Client command palette (`src/lib/search/palette.ts`) lazy-loads only on user activation, debounces `450ms`, enforces `minLength = 3`, cancels superseded fetches with `AbortController`, and caches query results in `sessionStorage` for 10 minutes.
  - Same-origin Worker endpoint (`GET /api/search`, `src/pages/api/search.ts`) rejects cross-site `Origin` requests (`403`), enforces a per-IP sliding window limit of `12 req / 60s` (`429 Retry-After: 60`), caches normalized lowercase queries in Cloudflare `caches.default` for `30 minutes` (`s-maxage=1800`) so repeat queries cost zero upstream quota, and degrades cleanly to HTTP `503` without breaking navigation.
  - Indexing hygiene (`public/robots.txt` + `astro.config.mjs` sitemap filter) excludes `/api/`, `/contact/thanks`, `/newsletter/*` confirmation/status routes, `/404`, and `/writing/tradie-redesign-snapshots/`.
  - `qa:search:benchmark` runs only on demand (never inside CI or `npm run qa`) so CI builds do not consume monthly free-tier query allowance.
- **Recommended dashboard guardrail (zero cost):** Configure a Cloudflare Dashboard free WAF Rate Limiting rule matching `URI Path equals /api/search` (or `/.well-known/search`) with a per-IP threshold aligned to 10–15 requests per 10s–60s window as an edge-level backstop in front of Worker execution.
