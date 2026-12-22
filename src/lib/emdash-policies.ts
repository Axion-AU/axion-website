import { getEmDashCollection, getEmDashEntry, getRequestContext } from 'emdash';
import { directRows, rowToEntry } from './emdash-direct.ts';
import { collectCursorPages } from './collect-cursor-pages.ts';

/**
 * View model for the EmDash `policy` collection (singular slug, as created in production).
 *
 * The first seven fields deliberately match the pre-migration Policy type
 * in src/data/policies.ts so the index and detail templates, FAQPage
 * structured data, breadcrumbs, and next-policy behaviour stay identical
 * through migration. Governance fields (owner, version, effective date,
 * last reviewed date, next review date) are mapped when present and are
 * not rendered publicly until the founder approves their presentation.
 * The internal change_notes field is never mapped into this view model,
 * so it cannot reach public output.
 */
export interface PolicyFaqItem {
  question: string;
  answer: string;
}

export interface PolicyEntry {
  slug: string;
  number: string;
  title: string;
  summary: string;
  seoDescription: string;
  commitments: string[];
  aims?: string;
  faq: PolicyFaqItem[];
  displayOrder: number;
  owner?: string;
  version?: string;
  effectiveDate?: string;
  lastReviewedDate?: string;
  nextReviewDate?: string;
  /** Entry-level updated timestamp (ISO) when EmDash provides it; used for sitemap lastmod. */
  updatedAt?: string;
}

type EntryLike = {
  id?: unknown;
  slug?: unknown;
  publishedAt?: unknown;
  updatedAt?: unknown;
  createdAt?: unknown;
  data?: Record<string, unknown>;
};

function slugOf(entry: EntryLike): string {
  if (typeof entry?.slug === 'string' && entry.slug) return entry.slug;
  if (typeof entry?.id === 'string' && entry.id) return entry.id;
  const dataSlug = entry?.data?.slug;
  return typeof dataSlug === 'string' ? dataSlug : '';
}

function dateOnly(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string') {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return value.slice(0, 10);
  }
  return '';
}

function isoOf(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string' && value.length > 0) return value;
  return '';
}

function repeaterParagraphs(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string') {
      if (item.trim()) out.push(item);
    } else if (item && typeof item === 'object') {
      const record = item as Record<string, unknown>;
      const text = record.paragraph ?? record.text ?? record.value;
      if (typeof text === 'string' && text.trim()) out.push(text);
    }
  }
  return out;
}

export function entryToPolicy(entry: EntryLike): PolicyEntry {
  const data = (entry?.data ?? {}) as Record<string, unknown>;
  const displayOrder =
    typeof data.display_order === 'number'
      ? data.display_order
      : typeof data.displayOrder === 'number'
        ? data.displayOrder
        : 0;
  const legacyNumber =
    typeof data.number === 'string' && data.number
      ? data.number
      : displayOrder > 0
        ? String(displayOrder).padStart(2, '0')
        : '';

  const faqItems = Array.isArray(data.faq_items)
    ? data.faq_items
        .map((item) => {
          const it = (item ?? {}) as Record<string, unknown>;
          return { question: String(it.question ?? ''), answer: String(it.answer ?? '') };
        })
        .filter((item) => item.question.length > 0)
    : Array.isArray(data.faq)
      ? (data.faq as PolicyFaqItem[]).filter((item) => item?.question)
      : [];

  const policy: PolicyEntry = {
    slug: slugOf(entry),
    number: legacyNumber,
    title: String(data.title ?? ''),
    summary: String(data.summary ?? ''),
    seoDescription: String(data.seo_description ?? data.seoDescription ?? ''),
    commitments: repeaterParagraphs(data.commitments),
    faq: faqItems,
    displayOrder,
  };

  const aims = typeof data.aims === 'string' && data.aims.trim() ? data.aims : undefined;
  if (aims) policy.aims = aims;
  if (typeof data.owner === 'string' && data.owner.trim()) policy.owner = data.owner;
  if (typeof data.version === 'string' && data.version.trim()) policy.version = data.version;

  const effectiveDate = dateOnly(data.effective_date ?? data.effectiveDate);
  if (effectiveDate) policy.effectiveDate = effectiveDate;
  const lastReviewedDate = dateOnly(data.last_reviewed_date ?? data.lastReviewedDate);
  if (lastReviewedDate) policy.lastReviewedDate = lastReviewedDate;
  const nextReviewDate = dateOnly(data.next_review_date ?? data.nextReviewDate);
  if (nextReviewDate) policy.nextReviewDate = nextReviewDate;

  const updatedAt = isoOf(entry?.updatedAt) || isoOf(entry?.publishedAt) || isoOf(entry?.createdAt);
  if (updatedAt) policy.updatedAt = updatedAt;

  return policy;
}

export function sortPolicies(policies: PolicyEntry[]): PolicyEntry[] {
  return policies.sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return a.title.localeCompare(b.title);
  });
}

/**
 * Published policies only. The EmDash runtime query layer returns
 * published entries for public reads, so drafts never reach the index,
 * detail routes, or the merged sitemap built from this list.
 */
export async function listPolicies(options?: { limit?: number }) {
  if (!getRequestContext()) {
    const limit = options?.limit;
    if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
      throw new Error('Invalid policy limit');
    }
    const rows = await directRows(
      `SELECT id, slug, created_at, updated_at, published_at,
              display_order, title, summary, seo_description, owner,
              effective_date, last_reviewed_date, next_review_date, aims,
              commitments, faq_items
         FROM ec_policy
        WHERE status = 'published' AND deleted_at IS NULL
        ORDER BY display_order ASC, title ASC, id ASC${limit === undefined ? '' : ' LIMIT ?'}`,
      limit === undefined ? [] : [limit],
    );
    const policies = sortPolicies(
      rows.map((row) => entryToPolicy(rowToEntry(row, ['commitments', 'faq_items']) as unknown as EntryLike)),
    );
    return { policies, cacheHint: { tags: ['policy'] } };
  }
  const entries = await collectCursorPages<EntryLike>(async (cursor, limit) => {
    const { entries, error, nextCursor } = await getEmDashCollection('policy', {
      limit,
      cursor,
      orderBy: { display_order: 'asc' },
    });
    if (error) throw error;
    return { items: (entries ?? []) as unknown as EntryLike[], nextCursor };
  }, options?.limit);
  return { policies: sortPolicies(entries.map(entryToPolicy)), cacheHint: { tags: ['policy'] } };
}

export async function getPolicy(slug: string) {
  if (!getRequestContext()) {
    const rows = await directRows(
      `SELECT id, slug, status, created_at, updated_at, published_at,
              display_order, title, summary, seo_description, owner,
              effective_date, last_reviewed_date, next_review_date, aims,
              commitments, faq_items
         FROM ec_policy
        WHERE slug = ? AND status = 'published' AND deleted_at IS NULL
        LIMIT 1`,
      [slug],
    );
    const row = rows[0];
    return {
      policy: row
        ? entryToPolicy(rowToEntry(row, ['commitments', 'faq_items']) as unknown as EntryLike)
        : null,
      cacheHint: { tags: ['policy'] },
    };
  }
  const { entry, error, cacheHint } = await getEmDashEntry('policy', slug);
  if (error) throw error;
  return { policy: entry ? entryToPolicy(entry as unknown as EntryLike) : null, cacheHint };
}
