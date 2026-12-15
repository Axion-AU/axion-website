import { createHash } from 'node:crypto';

export function normalizeForHash(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function stableValue(value) {
  if (value instanceof RegExp) return { source: value.source, flags: value.flags };
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableValue(value[key])]));
  }
  if (typeof value === 'function') return { function: value.toString() };
  return value;
}

export function stableJson(value) {
  return JSON.stringify(stableValue(value));
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * Define one canonical payload for both the model prompt and the route digest.
 * Review the complete payload, including separately labelled site chrome and
 * structured data. Preserve block boundaries and copy in public artefacts.
 */
export function getRouteReviewPayload(page, { normalizeCopyrightYear = false } = {}) {
  return {
    route: page.route,
    title: page.title ?? '',
    metaDescription: page.metaDescription ?? '',
    robots: page.robots ?? '',
    canonical: page.canonical ?? '',
    h1Texts: page.h1Texts ?? [],
    headings: page.headings ?? [],
    pageCopy: page.nonFaqBlocks?.length
      ? page.nonFaqBlocks
      : (page.nonFaqText ?? page.visibleText ?? page.fullVisibleText ?? ''),
    faqItems: page.faqItems ?? [],
    // The copyright year is generated at build time and changes automatically.
    sharedChrome: normalizeCopyrightYear
      ? (page.chromeText ?? '').replace(/©\s*20\d{2}\b/g, '© YEAR')
      : (page.chromeText ?? ''),
    accessibilityText: page.accessibilityText ?? [],
    images: (page.images ?? []).map(({ src, alt, hasAlt }) => ({ src, alt, hasAlt })),
    links: page.linkDetails ?? page.links ?? [],
    embeddedDocuments: page.embeddedDocuments ?? [],
    structuredData: page.jsonLdBlocks ?? page.jsonLd ?? [],
    documentText: page.documentText,
  };
}

export function computeRouteContentHash(routeData) {
  return sha256(stableJson(getRouteReviewPayload(routeData, { normalizeCopyrightYear: true })));
}

export function computeTextContentHash(text) {
  return sha256(String(text));
}
