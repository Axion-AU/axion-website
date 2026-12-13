import type { APIRoute } from 'astro';
import {
  normalizeSearchQuery,
  SEARCH_DEFAULT_LIMIT,
  SEARCH_MAX_LIMIT,
  transformSearchResponse,
  type RawSearchResponse,
} from '../../lib/search/sanitize.ts';
import { checkSearchRateLimit } from '../../lib/search/rate-limit.ts';

export const prerender = false;

const UPSTREAM_SEARCH_URL = 'https://search.axionventures.com.au/search';
const EDGE_CACHE_TTL_SECONDS = 1800;

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return (
      parsed.hostname === 'axionventures.com.au' ||
      parsed.hostname === 'www.axionventures.com.au' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

function parseLimit(rawLimit: string | null): number {
  const parsed = Number.parseInt(String(rawLimit ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return SEARCH_DEFAULT_LIMIT;
  return Math.min(SEARCH_MAX_LIMIT, parsed);
}

function getDefaultEdgeCache(): Cache | null {
  try {
    const cacheStorage = (globalThis as { caches?: { default?: Cache } }).caches;
    return cacheStorage?.default ?? null;
  } catch {
    return null;
  }
}

export const GET: APIRoute = async ({ request, url }) => {
  const origin = request.headers.get('origin');
  if (!isAllowedOrigin(origin)) {
    return jsonResponse(
      { ok: false, degraded: false, error: 'Cross-origin requests are not permitted.' },
      403,
    );
  }

  const normalized = normalizeSearchQuery(url.searchParams.get('q'));
  if (!normalized.ok) {
    return jsonResponse({ ok: false, degraded: false, error: normalized.error }, 400);
  }

  const limit = parseLimit(url.searchParams.get('limit'));
  const normalizedCacheKey = normalized.query.toLowerCase();
  const cacheUrl = `https://axionventures.com.au/__cache/search?q=${encodeURIComponent(normalizedCacheKey)}&limit=${limit}`;
  const edgeCache = getDefaultEdgeCache();

  if (edgeCache) {
    try {
      const hit = await edgeCache.match(cacheUrl);
      if (hit) {
        const hitPayload = (await hit.json()) as { results?: unknown[] };
        return jsonResponse(
          {
            ok: true,
            query: normalized.query,
            results: hitPayload.results ?? [],
            cached: true,
            degraded: false,
          },
          200,
          {
            'Cache-Control': `public, max-age=300, s-maxage=${EDGE_CACHE_TTL_SECONDS}`,
            'X-Axion-Search-Cache': 'HIT',
          },
        );
      }
    } catch {
      // Ignore cache read failures and proceed cleanly.
    }
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const rateDecision = checkSearchRateLimit(clientIp);
  if (!rateDecision.allowed) {
    return jsonResponse(
      {
        ok: false,
        degraded: true,
        error: 'Too many search requests right now. Wait a minute and try again.',
      },
      429,
      {
        'Retry-After': String(rateDecision.retryAfterSec),
      },
    );
  }

  try {
    const upstream = await fetch(UPSTREAM_SEARCH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: normalized.query,
        max_num_results: 12,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!upstream.ok) {
      return jsonResponse(
        {
          ok: false,
          degraded: true,
          error: 'Search is temporarily unavailable.',
        },
        503,
      );
    }

    const rawPayload = (await upstream.json()) as RawSearchResponse;
    if (!rawPayload?.success) {
      return jsonResponse(
        {
          ok: false,
          degraded: true,
          error: 'Search is temporarily unavailable.',
        },
        503,
      );
    }

    const results = transformSearchResponse(rawPayload, limit);
    const body = {
      ok: true,
      query: normalized.query,
      results,
      cached: false,
      degraded: false,
    };

    if (edgeCache) {
      try {
        await edgeCache.put(
          cacheUrl,
          new Response(JSON.stringify({ results }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': `public, max-age=300, s-maxage=${EDGE_CACHE_TTL_SECONDS}`,
            },
          }),
        );
      } catch {
        // Ignore cache write errors cleanly.
      }
    }

    return jsonResponse(body, 200, {
      'Cache-Control': `public, max-age=300, s-maxage=${EDGE_CACHE_TTL_SECONDS}`,
      'X-Axion-Search-Cache': 'MISS',
    });
  } catch {
    return jsonResponse(
      {
        ok: false,
        degraded: true,
        error: 'Search is temporarily unavailable.',
      },
      503,
    );
  }
};
