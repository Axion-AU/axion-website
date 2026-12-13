import { trackSafeEvent } from '../attribution.ts';

export const SEARCH_ASSISTED_STORAGE_KEY = 'axion.search.last_click';
export const SEARCH_ASSISTED_TTL_MS = 30 * 60 * 1000;

export type SearchOpenTrigger = 'shortcut' | 'desktop_nav' | 'mobile_nav';

export interface SanitizedQueryTelemetry {
  query_redacted?: string;
  query_length: number;
  word_count: number;
}

/**
 * Scrub likely personal identifiers (email addresses, long phone/account number runs, URLs)
 * before emitting search telemetry to Umami / GTM.
 */
export function sanitizeQueryForAnalytics(rawQuery: string): SanitizedQueryTelemetry {
  const trimmed = String(rawQuery ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = trimmed ? trimmed.split(' ').filter(Boolean) : [];

  let redacted = trimmed
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email]')
    .replace(/https?:\/\/\S+/gi, '[url]')
    .replace(/\b(?:\+?\d[\d\s-]{6,}\d)\b/g, '[number]')
    .toLowerCase()
    .trim()
    .slice(0, 80);

  if (!redacted || /^\[(?:email|url|number)\](?:\s*\[(?:email|url|number)\])*$/.test(redacted)) {
    return {
      query_length: trimmed.length,
      word_count: words.length,
    };
  }

  return {
    query_redacted: redacted,
    query_length: trimmed.length,
    word_count: words.length,
  };
}

function emitEvent(name: string, props: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined') return;
  const globalTrack = (
    window as Window & { axionTrack?: (n: string, d?: Record<string, string | number | boolean>) => void }
  ).axionTrack;
  if (typeof globalTrack === 'function') {
    globalTrack(name, props);
    return;
  }
  trackSafeEvent(name, props);
}

export function trackSearchOpen(trigger: SearchOpenTrigger): void {
  emitEvent('search_open', { trigger });
}

export function trackSearchQuery(params: {
  query: string;
  resultCount: number;
  latencyMs: number;
  cached: boolean;
  degraded: boolean;
}): void {
  const summary = sanitizeQueryForAnalytics(params.query);
  const props: Record<string, string | number | boolean> = {
    query_length: summary.query_length,
    word_count: summary.word_count,
    result_count: params.resultCount,
    latency_ms: Math.max(0, Math.round(params.latencyMs)),
    cached: params.cached,
    degraded: params.degraded,
  };
  if (summary.query_redacted) {
    props.query_redacted = summary.query_redacted;
  }
  emitEvent('search_query', props);
}

export function trackSearchResultClick(params: {
  targetPath: string;
  section: string;
  rank: number;
  score: number;
  queryLength: number;
}): void {
  emitEvent('search_result_click', {
    target_path: params.targetPath.slice(0, 160),
    section: params.section.slice(0, 40),
    rank: params.rank,
    score: params.score,
    query_length: params.queryLength,
  });

  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SEARCH_ASSISTED_STORAGE_KEY,
      JSON.stringify({
        target_path: params.targetPath.slice(0, 160),
        ts: Date.now(),
      }),
    );
  } catch {
    // ignore storage errors
  }
}
