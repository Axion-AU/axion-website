import { existsSync } from 'node:fs';
import { join } from 'node:path';

function collectJsonLdUrls(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdUrls(item, out);
    return out;
  }
  for (const [key, val] of Object.entries(node)) {
    if ((key === 'url' || key === 'contentUrl' || key === 'item') && typeof val === 'string') {
      out.push({ key, val });
    } else if (typeof val === 'object' && val !== null) {
      collectJsonLdUrls(val, out);
    }
  }
  return out;
}

/**
 * Validate built HTML metadata, JSON-LD integrity, rendered prose syntax, links, images, and tel links.
 * @param {ReturnType<import('../extract.mjs').extractBuiltHtml>} page
 * @param {{
 *   distDir?: string;
 *   redirects?: Map<string, { destination: string; status: number }>;
 *   snapshotPrefix?: string;
 *   requireAbsoluteJsonLdUrls?: boolean;
 * }} [opts]
 * @returns {{ file: string; rule: string; match: string }[]}
 */
export function checkStructuredDataAndHtml(page, opts = {}) {
  const findings = [];
  const file = page.route;

  if (page.isRedirect) return findings;

  const isSnapshot = opts.snapshotPrefix ? file.startsWith(opts.snapshotPrefix) : false;
  const isNoIndex = /\bnoindex\b/i.test(page.robots);

  // 1. Title & meta description
  if (!page.title) {
    findings.push({ file, rule: 'missing-title', match: '<title>' });
  } else if (!isSnapshot) {
    if ((page.title.match(/\|/g) ?? []).length > 1) {
      findings.push({ file, rule: 'double-pipe-title', match: page.title });
    }
    if (/\bPolicy\s*\|/i.test(page.title) && !/Privacy Policy/i.test(page.title)) {
      findings.push({ file, rule: 'awkward-policy-title', match: page.title });
    }
    if (page.title.length > 90) {
      findings.push({ file, rule: 'title-too-long', match: `${page.title.length} chars: ${page.title}` });
    }
  }

  if (!page.metaDescription) {
    findings.push({ file, rule: 'missing-meta-description', match: 'meta[name=description]' });
  } else if (!isSnapshot && !isNoIndex) {
    if (page.metaDescription.length < 40) {
      findings.push({
        file,
        rule: 'meta-description-too-short',
        match: `${page.metaDescription.length} chars: ${page.metaDescription}`,
      });
    } else if (page.metaDescription.length > 175) {
      findings.push({
        file,
        rule: 'meta-description-too-long',
        match: `${page.metaDescription.length} chars: ${page.metaDescription}`,
      });
    }
  }

  // 2. Single <h1>
  if (page.h1Count !== 1) {
    findings.push({ file, rule: 'single-h1-required', match: `found ${page.h1Count}` });
  }

  // 3. Snapshot noindex check
  if (isSnapshot && !/noindex,\s*nofollow/i.test(page.robots)) {
    findings.push({ file, rule: 'snapshot-missing-noindex', match: page.robots || '(missing)' });
  }

  // 4. JSON-LD integrity
  for (const err of page.jsonLdErrors) {
    findings.push({ file, rule: 'invalid-jsonld', match: err });
  }

  const seenIds = new Set();
  let breadcrumbCount = 0;
  let faqPageBlock = null;

  for (const block of page.jsonLdBlocks) {
    if (!block || typeof block !== 'object') continue;
    if (block['@id']) {
      const id = String(block['@id']);
      if (seenIds.has(id)) {
        findings.push({ file, rule: 'duplicate-jsonld-id', match: id });
      }
      seenIds.add(id);
    }
    if (block['@type'] === 'BreadcrumbList') {
      breadcrumbCount += 1;
    }
    if (block['@type'] === 'FAQPage') {
      faqPageBlock = block;
    }

    if (opts.requireAbsoluteJsonLdUrls !== false) {
      for (const { key, val } of collectJsonLdUrls(block)) {
        if (!/^https?:\/\//i.test(val) && !val.startsWith('#')) {
          findings.push({ file, rule: 'relative-jsonld-url', match: `${key}: ${val}` });
        }
      }
    }
  }

  if (breadcrumbCount > 1) {
    findings.push({ file, rule: 'duplicate-breadcrumb-schema', match: `count=${breadcrumbCount}` });
  }

  if (faqPageBlock && Array.isArray(faqPageBlock.mainEntity)) {
    const visibleQs = new Set(page.faqItems.map((f) => f.question.toLowerCase()));
    for (const q of faqPageBlock.mainEntity) {
      const name = String(q?.name ?? '').trim();
      if (name && visibleQs.size > 0 && !visibleQs.has(name.toLowerCase())) {
        findings.push({ file, rule: 'faq-schema-visible-mismatch', match: name });
      }
    }
  }

  // 5. Unrendered Markdown backticks or raw parenthesised internal paths in visible prose
  if (!isSnapshot) {
    for (const prose of page.proseBlocks) {
      const backtick = prose.match(/`[A-Za-z0-9_./@-]+`/);
      if (backtick) {
        findings.push({ file, rule: 'unrendered-markdown-backticks', match: backtick[0] });
      }
      const rawRoute = prose.match(/\(\/[a-z][a-z0-9/-]*\)/);
      if (rawRoute) {
        findings.push({ file, rule: 'raw-route-in-prose', match: rawRoute[0] });
      }
    }
  }

  // 6. Images & Links integrity when distDir is provided
  if (opts.distDir) {
    for (const img of page.images) {
      if (!img.hasAlt) {
        findings.push({ file, rule: 'img-missing-alt', match: img.src || 'unknown src' });
      }
      if (img.src && img.src.startsWith('/')) {
        const relAsset = img.src.split('?')[0].replace(/^\/+/, '');
        if (!existsSync(join(opts.distDir, relAsset))) {
          findings.push({ file, rule: 'broken-image-path', match: img.src });
        }
      }
    }

    const isBeforeBaselineSnapshot = isSnapshot && file.endsWith('-before.html');
    for (const href of page.links) {
      if (href.startsWith('//')) continue;
      if (href.startsWith('tel:')) {
        if (isBeforeBaselineSnapshot) continue;
        const cleaned = href.slice(4).replace(/[\s()-]/g, '');
        if (!/^\+\d{8,15}$/.test(cleaned)) {
          findings.push({ file, rule: 'non-e164-tel-link', match: href });
        }
      } else if (href.startsWith('/')) {
        const clean = href.split('#')[0].split('?')[0];
        if (!clean || clean === '/') {
          if (!existsSync(join(opts.distDir, 'index.html'))) {
            findings.push({ file, rule: 'broken-internal-link', match: href });
          }
          continue;
        }
        if (clean.startsWith('/api/') || opts.redirects?.has(clean)) continue;
        const rel = clean.replace(/^\/+/, '');
        const ok = [
          join(opts.distDir, rel),
          join(opts.distDir, `${rel}.html`),
          join(opts.distDir, rel, 'index.html'),
        ].some((candidate) => existsSync(candidate));
        if (!ok) {
          findings.push({ file, rule: 'broken-internal-link', match: href });
        }
      }
    }
  }

  return findings;
}
