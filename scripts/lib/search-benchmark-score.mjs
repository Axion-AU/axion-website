import { isDisallowedSearchPath } from '../../src/lib/search/sanitize.ts';

export function normalizeCanonicalUrl(rawKey) {
  const value = String(rawKey ?? '').trim();
  if (!value) return '';
  try {
    const parsed = value.startsWith('http')
      ? new URL(value)
      : new URL(value.startsWith('/') ? value : `/${value}`, 'https://axionventures.com.au');
    let pathname = parsed.pathname.replace(/\.html$/i, '').replace(/\/index$/i, '/') || '/';
    if (pathname.length > 1 && pathname.endsWith('/')) {
      pathname = pathname.slice(0, -1);
    }
    return `https://axionventures.com.au${pathname === '/' ? '/' : pathname}`;
  } catch {
    return value;
  }
}

export function extractDeduplicatedUrls(chunks) {
  const seen = new Set();
  const ranked = [];

  for (const chunk of chunks ?? []) {
    const url = normalizeCanonicalUrl(chunk?.item?.key);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    ranked.push({
      url,
      score: typeof chunk?.score === 'number' && Number.isFinite(chunk.score) ? chunk.score : 0,
      timestamp: typeof chunk?.item?.timestamp === 'number' && Number.isFinite(chunk.item.timestamp) ? chunk.item.timestamp : null,
      disallowed: isDisallowedSearchPath(new URL(url).pathname),
    });
  }

  return ranked;
}

export function scoreBenchmarkResults(records, nowMs = Date.now()) {
  const perQuery = [];
  let top1Hits = 0;
  let top3Hits = 0;
  let top5Hits = 0;
  let reciprocalRankSum = 0;
  let topScoreSum = 0;
  let scoredCount = 0;
  let minTs = Infinity;
  let maxTs = -Infinity;
  const unintendedUrls = new Set();

  for (const record of records) {
    const expectedSet = new Set((record.expectedCanonicalUrls ?? []).map(normalizeCanonicalUrl));
    const ranked = extractDeduplicatedUrls(record.chunks);

    for (const item of ranked) {
      if (item.disallowed) unintendedUrls.add(item.url);
      if (item.timestamp !== null) {
        if (item.timestamp < minTs) minTs = item.timestamp;
        if (item.timestamp > maxTs) maxTs = item.timestamp;
      }
    }

    let firstHitRank = null;
    for (let i = 0; i < ranked.length; i += 1) {
      if (expectedSet.has(ranked[i].url)) {
        firstHitRank = i + 1;
        break;
      }
    }

    if (firstHitRank === 1) top1Hits += 1;
    if (firstHitRank !== null && firstHitRank <= 3) top3Hits += 1;
    if (firstHitRank !== null && firstHitRank <= 5) top5Hits += 1;
    if (firstHitRank !== null) reciprocalRankSum += 1 / firstHitRank;

    const topScore = ranked[0]?.score ?? 0;
    if (ranked.length > 0) {
      topScoreSum += topScore;
      scoredCount += 1;
    }

    perQuery.push({
      id: record.id,
      category: record.category,
      query: record.query,
      expectedCanonicalUrls: [...expectedSet],
      topUrls: ranked.slice(0, 5).map((r) => ({ url: r.url, score: Math.round(r.score * 1000) / 1000 })),
      firstHitRank,
      reciprocalRank: firstHitRank ? Math.round((1 / firstHitRank) * 1000) / 1000 : 0,
      topScore: Math.round(topScore * 1000) / 1000,
    });
  }

  const total = Math.max(1, records.length);
  const freshness =
    Number.isFinite(minTs) && Number.isFinite(maxTs)
      ? {
          oldestIndexedIso: new Date(minTs).toISOString(),
          newestIndexedIso: new Date(maxTs).toISOString(),
          maxAgeHours: Math.round(((nowMs - minTs) / 3_600_000) * 10) / 10,
        }
      : {
          oldestIndexedIso: null,
          newestIndexedIso: null,
          maxAgeHours: null,
        };

  return {
    totalQueries: records.length,
    top1Accuracy: Math.round((top1Hits / total) * 1000) / 1000,
    top3Accuracy: Math.round((top3Hits / total) * 1000) / 1000,
    top5Accuracy: Math.round((top5Hits / total) * 1000) / 1000,
    mrr: Math.round((reciprocalRankSum / total) * 1000) / 1000,
    meanTopScore: scoredCount > 0 ? Math.round((topScoreSum / scoredCount) * 1000) / 1000 : 0,
    freshness,
    unintendedUrls: [...unintendedUrls].sort(),
    perQuery,
  };
}
