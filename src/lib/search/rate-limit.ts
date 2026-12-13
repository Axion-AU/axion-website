const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS = 12;
const MAX_TRACKED_KEYS = 2_000;

const requestBuckets = new Map<string, number[]>();

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSec: number;
  remaining: number;
}

/**
 * Sliding-window per-key rate limiter to prevent burst abuse against upstream AI Search quota.
 */
export function checkSearchRateLimit(
  key: string,
  nowMs = Date.now(),
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS,
): RateLimitDecision {
  const safeKey = key.trim() || 'anonymous';
  const cutoff = nowMs - windowMs;

  // Keep memory bounded if many distinct IPs hit the worker isolate.
  if (requestBuckets.size >= MAX_TRACKED_KEYS && !requestBuckets.has(safeKey)) {
    for (const [k, timestamps] of requestBuckets) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        requestBuckets.delete(k);
      } else {
        requestBuckets.set(k, fresh);
      }
      if (requestBuckets.size < MAX_TRACKED_KEYS) break;
    }
    if (requestBuckets.size >= MAX_TRACKED_KEYS) {
      const oldestKey = requestBuckets.keys().next().value;
      if (oldestKey) requestBuckets.delete(oldestKey);
    }
  }

  const recent = (requestBuckets.get(safeKey) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRequests) {
    const oldestRecent = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldestRecent + windowMs - nowMs) / 1000));
    requestBuckets.set(safeKey, recent);
    return {
      allowed: false,
      retryAfterSec,
      remaining: 0,
    };
  }

  recent.push(nowMs);
  requestBuckets.set(safeKey, recent);
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, maxRequests - recent.length),
  };
}

export function resetSearchRateLimits(): void {
  requestBuckets.clear();
}
