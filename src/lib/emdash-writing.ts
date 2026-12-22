import { getEmDashCollection, getEmDashEntry, getRequestContext } from 'emdash';
import type { PortableTextBlock } from 'emdash/ui';
import { directRows, rowToEntry } from './emdash-direct.ts';

/**
 * View model for the EmDash `writing` collection, shaped to match the
 * pre-migration Post type (src/data/writing/types.ts) so page markup,
 * JSON-LD and RSS output stay identical. Single source of truth for
 * migrated editorial content is EmDash (D1); the old TS files remain in
 * git only until production migration is accepted.
 */
export interface WritingFaqItem {
  question: string;
  answer: string;
}

export interface WritingPost {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD (UTC date of the published datetime), as rendered before. */
  date: string;
  category: string;
  /** Entry-level publication timestamp (ISO) when EmDash provides it; used only as a same-date sort tie-break, never rendered. */
  publishedAt?: string;
  readingMinutes: number;
  targetQuery: string;
  /**
   * Internal-only commercial objective key (e.g. 'slopcheck-scan',
   * 'second-opinion', 'assure', 'prototype-rescue', 'on-call', 'none').
   * The EmDash schema field does not exist yet (see
   * docs/emdash-integration.md); mapped defensively so it flows through
   * when set. Never rendered as text; it only selects a template CTA.
   */
  commercialObjective?: string;
  ogImage?: string;
  faq?: {
    heading: string;
    headingId: string;
    intro: string;
    items: WritingFaqItem[];
  };
  body: PortableTextBlock[];
}

type EntryLike = {
  id?: unknown;
  slug?: unknown;
  publishedAt?: unknown;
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

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Everything a listing, feed or sitemap consumer needs, without the article
 * body. Mapping the full PortableText array for entries that are only ever
 * rendered as cards, links or metadata is wasted Worker CPU on every SSR
 * request (the homepage 1102 failures); the EmDash 1.8 collection API has no
 * field projection, so the saving has to happen here.
 */
export type WritingPostSummary = Omit<WritingPost, 'body'>;

export function entryToWritingSummary(entry: EntryLike): WritingPostSummary {
  const data = (entry?.data ?? {}) as Record<string, unknown>;
  const post: WritingPostSummary = {
    slug: slugOf(entry),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    date: dateOnly(data.date),
    category: String(data.category ?? ''),
    readingMinutes: typeof data.reading_minutes === 'number' ? data.reading_minutes : 0,
    targetQuery: String(data.target_query ?? ''),
  };
  const publishedAt =
    typeof entry?.publishedAt === 'string' && entry.publishedAt
      ? entry.publishedAt
      : typeof entry?.createdAt === 'string' && entry.createdAt
        ? entry.createdAt
        : undefined;
  if (publishedAt) post.publishedAt = publishedAt;
  if (typeof data.og_image === 'string' && data.og_image) post.ogImage = data.og_image;
  if (typeof data.commercial_objective === 'string' && data.commercial_objective) {
    post.commercialObjective = data.commercial_objective;
  }

  const faqItems = Array.isArray(data.faq_items)
    ? data.faq_items
        .map((item) => {
          const it = (item ?? {}) as Record<string, unknown>;
          return { question: String(it.question ?? ''), answer: String(it.answer ?? '') };
        })
        .filter((item) => item.question.length > 0)
    : [];
  const faqHeading = typeof data.faq_heading === 'string' ? data.faq_heading : '';
  if (faqHeading && faqItems.length > 0) {
    post.faq = {
      heading: faqHeading,
      headingId:
        typeof data.faq_heading_id === 'string' && data.faq_heading_id
          ? data.faq_heading_id
          : slugifyHeading(faqHeading),
      intro: typeof data.faq_intro === 'string' ? data.faq_intro : '',
      items: faqItems,
    };
  }
  return post;
}

export function entryToWritingPost(entry: EntryLike): WritingPost {
  const data = (entry?.data ?? {}) as Record<string, unknown>;
  return {
    ...entryToWritingSummary(entry),
    body: Array.isArray(data.body) ? (data.body as PortableTextBlock[]) : [],
  };
}

/** Newest first by publication date. Same-date ties (routine at 3
 *  posts/day) keep the order listWritingPosts requested from EmDash
 *  (published_at desc) via stable sort; a publishedAt on the view
 *  model, when present, breaks ties first. The astro query layer's
 *  ContentEntry carries no timestamps, so DB order is authoritative. */
export function sortWritingPosts(posts: WritingPostSummary[]): WritingPostSummary[] {
  return posts.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.publishedAt && b.publishedAt && a.publishedAt !== b.publishedAt) {
      return a.publishedAt < b.publishedAt ? 1 : -1;
    }
    return 0;
  });
}

export async function listWritingPosts(options?: { limit?: number }) {
  if (!getRequestContext()) {
    const limit = options?.limit ?? 100;
    const rows = await directRows(
      `SELECT id, slug, status, created_at, updated_at, published_at,
              title, description, category, date, reading_minutes,
              target_query, og_image, faq_heading, faq_heading_id,
              faq_intro, faq_items, commercial_objective
         FROM ec_writing
        WHERE status = 'published' AND deleted_at IS NULL
        ORDER BY published_at DESC
        LIMIT ?`,
      [limit],
    );
    const posts = sortWritingPosts(
      rows.map((row) => entryToWritingSummary(rowToEntry(row, ['faq_items']) as unknown as EntryLike)),
    );
    return { posts, cacheHint: { tags: ['writing'] } };
  }
  const { entries, error, cacheHint } = await getEmDashCollection('writing', {
    // Callers that render only a few posts pass a small limit so the
    // Worker does not serialise every article body per request (the
    // homepage 1102 failures). Default keeps the full set for the
    // writing index, sitemap and RSS, which need every post. Note the
    // default 100 cap will silently truncate once the corpus passes
    // 100 posts; raise it deliberately at that point.
    limit: options?.limit ?? 100,
    orderBy: { published_at: 'desc' },
  });
  if (error) throw error;
  // Summaries only: no caller of this list needs article bodies, and the
  // full entry mapping is what pushed the homepage Worker over its CPU
  // limit. Article pages use getWritingPost, which keeps the body.
  const posts = sortWritingPosts((entries ?? []).map((e) => entryToWritingSummary(e as unknown as EntryLike)));
  return { posts, cacheHint };
}

export async function getWritingPost(slug: string) {
  if (!getRequestContext()) {
    const rows = await directRows(
      `SELECT id, slug, status, created_at, updated_at, published_at,
              title, description, category, date, reading_minutes,
              target_query, og_image, faq_heading, faq_heading_id,
              faq_intro, faq_items, body, commercial_objective
         FROM ec_writing
        WHERE slug = ? AND status = 'published' AND deleted_at IS NULL
        LIMIT 1`,
      [slug],
    );
    const row = rows[0];
    return {
      post: row
        ? entryToWritingPost(rowToEntry(row, ['faq_items', 'body']) as unknown as EntryLike)
        : null,
      cacheHint: { tags: ['writing'] },
    };
  }
  const { entry, error, cacheHint } = await getEmDashEntry('writing', slug);
  if (error) throw error;
  return { post: entry ? entryToWritingPost(entry as unknown as EntryLike) : null, cacheHint };
}
