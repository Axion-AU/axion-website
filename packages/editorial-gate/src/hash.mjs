import { createHash } from 'node:crypto';

/**
 * Normalize dynamic year stamps so annual copyright bumps do not invalidate copy attestations,
 * while any change to prose, FAQs, headings, metadata, or structured data changes the hash.
 * @param {string} value
 * @returns {string}
 */
export function normalizeForHash(value) {
  return String(value ?? '')
    .replace(/©\s*20\d{2}\b/g, '© YEAR')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Compute a deterministic SHA-256 content hash for a built route payload.
 * @param {{
 *   route: string;
 *   title?: string;
 *   metaDescription?: string;
 *   canonical?: string;
 *   h1Texts?: string[];
 *   visibleText?: string;
 *   fullVisibleText?: string;
 *   nonFaqText?: string;
 *   faqItems?: { question: string; answer: string }[];
 *   jsonLd?: unknown[];
 *   jsonLdBlocks?: unknown[];
 * }} routeData
 * @returns {string}
 */
export function computeRouteContentHash(routeData) {
  const payload = {
    route: routeData.route,
    title: normalizeForHash(routeData.title),
    metaDescription: normalizeForHash(routeData.metaDescription),
    canonical: normalizeForHash(routeData.canonical),
    h1Texts: (routeData.h1Texts ?? []).map(normalizeForHash),
    visibleText: normalizeForHash(routeData.visibleText ?? routeData.fullVisibleText),
    nonFaqText: normalizeForHash(routeData.nonFaqText),
    faqItems: (routeData.faqItems ?? []).map((item) => ({
      question: normalizeForHash(item.question),
      answer: normalizeForHash(item.answer),
    })),
    jsonLd: routeData.jsonLdBlocks ?? routeData.jsonLd ?? [],
  };
  return createHash('sha256').update(JSON.stringify(payload), 'utf8').digest('hex');
}

/**
 * Compute a deterministic SHA-256 hash for plain text (e.g. public/llms.txt).
 * @param {string} text
 * @returns {string}
 */
export function computeTextContentHash(text) {
  return createHash('sha256').update(normalizeForHash(text), 'utf8').digest('hex');
}
