export const SEARCH_QUERY_MIN_LENGTH = 3;
export const SEARCH_QUERY_MAX_LENGTH = 160;
export const SEARCH_DEFAULT_LIMIT = 6;
export const SEARCH_MAX_LIMIT = 8;

export const ALLOWED_SITE_ORIGIN = 'https://axionventures.com.au';

export const DISALLOWED_PATH_PREFIXES = [
  '/api/',
  '/contact/thanks',
  '/newsletter/check-your-email',
  '/newsletter/confirm',
  '/newsletter/confirmed',
  '/newsletter/link-expired',
  '/newsletter/problem',
  '/newsletter/unsubscribed',
  '/404',
  '/writing/tradie-redesign-snapshots/',
] as const;

export type SearchSectionBadge =
  | 'Services'
  | 'Assure'
  | 'Tools'
  | 'Work'
  | 'Ventures'
  | 'Research'
  | 'Writing'
  | 'Policies'
  | 'Agents'
  | 'Company';

export interface SearchChunkItem {
  key?: string;
  timestamp?: number;
  metadata?: {
    title?: string;
    description?: string;
  };
}

export interface RawSearchChunk {
  id?: string;
  type?: string;
  score?: number;
  text?: string;
  item?: SearchChunkItem;
}

export interface RawSearchResponse {
  success?: boolean;
  result?: {
    search_query?: string;
    chunks?: RawSearchChunk[];
  };
}

export interface CleanSearchResult {
  url: string;
  path: string;
  title: string;
  excerpt: string;
  section: SearchSectionBadge;
  score: number;
  updatedAt?: string;
}

/** Validate and normalise a user query before sending upstream or reading cache. */
export function normalizeSearchQuery(raw: unknown): { ok: true; query: string } | { ok: false; error: string } {
  const collapsed = String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (collapsed.length < SEARCH_QUERY_MIN_LENGTH) {
    return { ok: false, error: `Enter at least ${SEARCH_QUERY_MIN_LENGTH} characters.` };
  }
  if (collapsed.length > SEARCH_QUERY_MAX_LENGTH) {
    return {
      ok: false,
      error: `Keep queries under ${SEARCH_QUERY_MAX_LENGTH} characters.`,
    };
  }
  return { ok: true, query: collapsed };
}

/** Check whether a canonical URL or path is a non-public utility/transactional page. */
export function isDisallowedSearchPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (normalized === '/.well-known/search') return false;
  return DISALLOWED_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix),
  );
}

/** Strip trailing brand suffix cleanly for display inside the command palette. */
export function cleanResultTitle(rawTitle: string | undefined, fallbackPath: string): string {
  const cleaned = String(rawTitle ?? '')
    .replace(/\s*\|\s*Axion Ventures\s*$/i, '')
    .replace(/\s*\|\s*Axion\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned) return cleaned;
  if (fallbackPath === '/') return 'Axion Ventures';
  return fallbackPath
    .replace(/^\/+/, '')
    .replace(/[-/]+/g, ' ')
    .trim();
}

/** Strip fenced JSON-LD / code blocks and Markdown noise so human excerpts read cleanly. */
export function cleanSnippet(chunkText: string | undefined, fallbackDescription?: string): string {
  let text = String(chunkText ?? '');

  // Strip fenced code blocks (notably Cloudflare crawler chunks containing ```json schema)
  text = text.replace(/```[\s\S]*?```/g, ' ');
  // Remove truncated fenced code tails if a chunk split inside a code fence
  text = text.replace(/```[\s\S]*$/g, ' ');
  // Remove bare JSON-LD objects if un-fenced at the tail
  text = text.replace(/\{\s*"@context"\s*:[\s\S]*$/g, ' ');
  // Strip Markdown images and unwrap Markdown links [label](url) -> label
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  // Strip Markdown headings/blockquote prefixes and inline emphasis markers
  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, '');
  text = text.replace(/^\s{0,3}>\s?/gm, '');
  text = text.replace(/[`*_~]+/g, '');
  text = text.replace(/\s+/g, ' ').trim();

  if (text.length < 30 && fallbackDescription) {
    text = String(fallbackDescription).replace(/\s+/g, ' ').trim();
  }

  const maxLen = 190;
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/** Map canonical pathname to one of Axion's visual section badges. */
export function classifySection(pathname: string): SearchSectionBadge {
  const p = pathname.toLowerCase();
  if (
    p === '/services' ||
    p.startsWith('/services/') ||
    p === '/prototype-rescue' ||
    p === '/slc'
  ) {
    return 'Services';
  }
  if (p === '/assure' || p === '/assess' || p === '/slopcheck' || p === '/mergegate') {
    return 'Assure';
  }
  if (
    p === '/tools' ||
    p.startsWith('/tools/') ||
    p === '/adm-check' ||
    p === '/bundlebound' ||
    p === '/quarantine-check' ||
    p === '/tender-check' ||
    p === '/forecourt-receipt-check' ||
    p === '/transport-accessibility-report'
  ) {
    return 'Tools';
  }
  if (p === '/work' || p.startsWith('/work/')) return 'Work';
  if (p === '/ventures' || p.startsWith('/ventures/')) return 'Ventures';
  if (p === '/research' || p.startsWith('/research/')) return 'Research';
  if (p === '/writing' || p.startsWith('/writing/')) return 'Writing';
  if (p === '/policies' || p.startsWith('/policies/')) return 'Policies';
  if (p === '/agents' || p.startsWith('/agents/')) return 'Agents';
  return 'Company';
}

/** Canonicalise an indexed key into path and canonical URL, rejecting off-domain URLs. */
export function canonicaliseSearchKey(rawKey: string | undefined): { path: string; url: string } | null {
  const value = String(rawKey ?? '').trim();
  if (!value) return null;
  try {
    const parsed = value.startsWith('http')
      ? new URL(value)
      : new URL(value.startsWith('/') ? value : `/${value}`, ALLOWED_SITE_ORIGIN);
    if (parsed.hostname !== 'axionventures.com.au' && parsed.hostname !== 'www.axionventures.com.au') {
      return null;
    }
    let path = parsed.pathname.replace(/\.html$/i, '').replace(/\/index$/i, '/') || '/';
    if (path.length > 1 && path.endsWith('/')) {
      path = path.slice(0, -1);
    }
    return {
      path,
      url: `${ALLOWED_SITE_ORIGIN}${path === '/' ? '/' : path}`,
    };
  } catch {
    return null;
  }
}

/** Filter, deduplicate by canonical pathname, and shape AI Search chunks for UI display. */
export function transformSearchResponse(
  payload: RawSearchResponse | null | undefined,
  limit = SEARCH_DEFAULT_LIMIT,
): CleanSearchResult[] {
  const safeLimit = Math.max(1, Math.min(SEARCH_MAX_LIMIT, Math.floor(limit) || SEARCH_DEFAULT_LIMIT));
  const chunks = Array.isArray(payload?.result?.chunks) ? payload.result.chunks : [];
  const bestByPath = new Map<string, CleanSearchResult>();

  for (const chunk of chunks) {
    const canonical = canonicaliseSearchKey(chunk?.item?.key);
    if (!canonical) continue;
    if (isDisallowedSearchPath(canonical.path)) continue;

    // Exclude raw machine downloads like .csv/.json/.py from human modal results when cleaner pages exist
    if (/\.(?:csv|json|py|xml|txt)$/i.test(canonical.path)) continue;

    const score = typeof chunk.score === 'number' && Number.isFinite(chunk.score) ? chunk.score : 0;
    const excerpt = cleanSnippet(chunk.text, chunk.item?.metadata?.description);
    if (!excerpt) continue;

    const updatedAt =
      typeof chunk.item?.timestamp === 'number' && Number.isFinite(chunk.item.timestamp)
        ? new Date(chunk.item.timestamp).toISOString()
        : undefined;

    const candidate: CleanSearchResult = {
      url: canonical.url,
      path: canonical.path,
      title: cleanResultTitle(chunk.item?.metadata?.title, canonical.path),
      excerpt,
      section: classifySection(canonical.path),
      score: Math.round(score * 1000) / 1000,
      ...(updatedAt ? { updatedAt } : {}),
    };

    const existing = bestByPath.get(canonical.path);
    if (!existing || candidate.score > existing.score) {
      bestByPath.set(canonical.path, candidate);
    }
  }

  return Array.from(bestByPath.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, safeLimit);
}
