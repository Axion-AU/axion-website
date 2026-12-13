import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { loadGateConfig, resolveProfile } from './config.mjs';
import { extractBuiltHtml, extractSourceProse } from './extract.mjs';
import { computeRouteContentHash, computeTextContentHash } from './hash.mjs';
import { checkAustralianEnglish } from './rules/australian-english.mjs';
import { checkCommercialConsistency } from './rules/commercial-consistency.mjs';
import { checkFaqDuplication, checkLlmsTxtDuplication } from './rules/duplication.mjs';
import { checkJargon } from './rules/jargon-guard.mjs';
import { checkProhibitedLanguage } from './rules/prohibited-language.mjs';
import { checkStructuredDataAndHtml } from './rules/structured-data.mjs';
import {
  assertCrossModelReviewer,
  normalizeModelFamily,
  reviewRouteWithIndependentModel,
  verifyAttestationFile,
} from './reviewer/independent-review.mjs';
import { RUBRIC_VERSION, evaluateRubricResult } from './reviewer/rubric.mjs';

export {
  loadGateConfig,
  resolveProfile,
  extractBuiltHtml,
  extractSourceProse,
  computeRouteContentHash,
  computeTextContentHash,
  checkAustralianEnglish,
  checkCommercialConsistency,
  checkFaqDuplication,
  checkLlmsTxtDuplication,
  checkJargon,
  checkProhibitedLanguage,
  checkStructuredDataAndHtml,
  assertCrossModelReviewer,
  normalizeModelFamily,
  reviewRouteWithIndependentModel,
  verifyAttestationFile,
  evaluateRubricResult,
  RUBRIC_VERSION,
};

/**
 * Audit a single text document with all deterministic prose rules for a profile or config.
 * @param {string} text
 * @param {{
 *   file?: string;
 *   scope?: 'writing-post' | 'public-snapshot' | 'public-copy';
 *   profile?: 'universal' | 'axion-studio' | 'venture' | 'small-business';
 *   allowlist?: string[];
 *   currencyPrefix?: string;
 *   jargonRules?: any[];
 *   forbiddenClaimRules?: any[];
 *   extraProhibitedPatterns?: any[];
 *   isRawSource?: boolean;
 *   skipJargon?: boolean;
 * }} [opts]
 */
export function auditEditorialText(text, opts = {}) {
  const file = opts.file ?? 'input';
  const scope = opts.scope ?? 'public-copy';
  const profile = resolveProfile(opts.profile ?? 'axion-studio');
  const prose = opts.isRawSource ? extractSourceProse(text, { file }) : String(text ?? '');

  const findings = [];

  findings.push(
    ...checkProhibitedLanguage(prose, {
      file,
      scope,
      extraPatterns: opts.extraProhibitedPatterns ?? profile.extraProhibitedPatterns,
    }),
  );

  if (scope !== 'public-snapshot') {
    findings.push(
      ...checkAustralianEnglish(prose, {
        file,
        allowlist: opts.allowlist ?? profile.allowlist,
      }),
    );

    findings.push(
      ...checkCommercialConsistency(prose, {
        file,
        currencyPrefix: opts.currencyPrefix ?? profile.currencyPrefix,
        forbiddenClaimRules: opts.forbiddenClaimRules ?? profile.forbiddenClaimRules,
      }),
    );

    if (!opts.skipJargon) {
      findings.push(
        ...checkJargon(prose, {
          file,
          jargonRules: opts.jargonRules ?? profile.jargonRules,
        }),
      );
    }
  }

  return findings;
}

function walkFiles(dir, extensions) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...walkFiles(full, extensions));
    } else if (extensions.some((ext) => full.endsWith(ext))) {
      results.push(full);
    }
  }
  return results.sort();
}

function loadRedirectsFromAstro(astroConfigPath) {
  const sources = new Map();
  if (!existsSync(astroConfigPath)) return sources;
  const configText = readFileSync(astroConfigPath, 'utf8');
  const redirectBlock = configText.match(/redirects:\s*\{([\s\S]*?)\n\s*\}/);
  if (redirectBlock) {
    for (const m of redirectBlock[1].matchAll(/'([^']+)':\s*\{\s*destination:\s*'([^']+)',\s*status:\s*(\d+)/g)) {
      sources.set(m[1], { destination: m[2], status: Number(m[3]) });
    }
  }
  return sources;
}

/**
 * Run deterministic editorial checks across source files.
 */
export function runSourceChecks(config) {
  const findings = [];
  const root = config.rootDir;
  let checkedCount = 0;

  const sourceExtensions = ['.astro', '.tsx', '.ts', '.mdx', '.md', '.html'];
  const sourceFiles = new Set();

  for (const entry of config.sourceGlobs ?? []) {
    const abs = resolve(root, entry);
    if (!existsSync(abs)) continue;
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const f of walkFiles(abs, sourceExtensions)) sourceFiles.add(f);
    } else {
      sourceFiles.add(abs);
    }
  }

  for (const extraFile of config.publicCopyFiles ?? []) {
    const abs = resolve(root, extraFile);
    if (existsSync(abs)) sourceFiles.add(abs);
  }

  for (const file of [...sourceFiles].sort()) {
    const rel = relative(root, file);
    if (rel.includes('/api/') || /\/lib\/(attio|attribution|repair-decision|utils)\.ts$/.test(rel)) {
      continue;
    }
    const raw = readFileSync(file, 'utf8');
    const isWritingPost = rel.includes('src/data/writing/posts/');
    const isSharedComponentOrData =
      rel.includes('src/components/') ||
      rel.includes('src/data/') ||
      rel.includes('src/layouts/') ||
      rel.includes('src/lib/');

    checkedCount += 1;
    findings.push(
      ...auditEditorialText(raw, {
        file: rel,
        scope: isWritingPost ? 'writing-post' : 'public-copy',
        profile: config.profile,
        allowlist: config.allowlist,
        currencyPrefix: config.currencyPrefix,
        jargonRules: config.jargonRules,
        forbiddenClaimRules: config.forbiddenClaimRules,
        extraProhibitedPatterns: config.extraProhibitedPatterns,
        isRawSource: true,
        // Page-level jargon expansion checks run cleanly on rendered built HTML, not isolated partial components/data files
        skipJargon: isSharedComponentOrData,
      }),
    );
  }

  if (config.snapshotDir) {
    const snapshotAbs = resolve(root, config.snapshotDir);
    const snapshotFiles = walkFiles(snapshotAbs, ['.html']);
    for (const file of snapshotFiles) {
      checkedCount += 1;
      findings.push(
        ...auditEditorialText(readFileSync(file, 'utf8'), {
          file: relative(root, file),
          scope: 'public-snapshot',
          profile: config.profile,
        }),
      );
    }
  }

  if (config.llmsTxtPath) {
    const llmsAbs = resolve(root, config.llmsTxtPath);
    if (existsSync(llmsAbs)) {
      checkedCount += 1;
      const llmsText = readFileSync(llmsAbs, 'utf8');
      findings.push(
        ...auditEditorialText(llmsText, {
          file: config.llmsTxtPath,
          scope: 'public-copy',
          profile: config.profile,
          allowlist: config.allowlist,
          currencyPrefix: config.currencyPrefix,
          forbiddenClaimRules: config.forbiddenClaimRules,
          extraProhibitedPatterns: config.extraProhibitedPatterns,
          isRawSource: true,
          skipJargon: true,
        }),
      );
      findings.push(...checkLlmsTxtDuplication(llmsText, config.llmsTxtPath));
    }
  }

  return { findings, checkedCount };
}

/**
 * Collect extracted route objects and content hashes from dist/client and llms.txt.
 */
export function collectBuiltRoutes(config) {
  const distDir = resolve(config.rootDir, config.distDir);
  if (!existsSync(distDir)) {
    throw new Error(`Missing build output directory: ${distDir}`);
  }

  const htmlFiles = walkFiles(distDir, ['.html']);
  const pages = [];
  const reviewableRoutes = [];

  for (const file of htmlFiles) {
    const relFile = relative(distDir, file);
    const rawHtml = readFileSync(file, 'utf8');
    const page = extractBuiltHtml(rawHtml, relFile);
    pages.push({ file, relFile, page });

    const isSnapshot = config.snapshotUrlPrefix ? relFile.startsWith(config.snapshotUrlPrefix) : false;
    const isSkipped = (config.skipReviewPaths ?? []).some((p) => relFile === p || relFile.startsWith(p));
    if (!page.isRedirect && !isSnapshot && !isSkipped) {
      reviewableRoutes.push({
        route: relFile,
        page,
        contentHash: computeRouteContentHash(page),
      });
    }
  }

  if (config.llmsTxtPath) {
    const llmsAbs = resolve(config.rootDir, config.llmsTxtPath);
    if (existsSync(llmsAbs)) {
      const llmsText = readFileSync(llmsAbs, 'utf8');
      reviewableRoutes.push({
        route: config.llmsTxtPath,
        page: {
          route: config.llmsTxtPath,
          title: 'llms.txt',
          metaDescription: '',
          h1Texts: [],
          nonFaqText: llmsText,
          visibleText: llmsText,
          faqItems: [],
          jsonLdBlocks: [],
        },
        contentHash: computeTextContentHash(llmsText),
      });
    }
  }

  return { distDir, pages, reviewableRoutes };
}

/**
 * Run all built-site structured data, FAQ duplication, jargon, commercial, and prose checks.
 */
export function runBuiltChecks(config) {
  const { distDir, pages } = collectBuiltRoutes(config);
  const redirects = loadRedirectsFromAstro(resolve(config.rootDir, config.astroConfigPath));
  const findings = [];

  for (const req of config.requiredRedirects ?? []) {
    const found = redirects.get(req.from);
    if (!found || found.destination !== req.to || found.status !== (req.status ?? 301)) {
      findings.push({
        file: config.astroConfigPath,
        rule: 'missing-required-redirect',
        match: `${req.from} -> ${req.to} (${req.status ?? 301})`,
      });
    }
  }

  if (config.requiredHeadersSnippets && config.requiredHeadersSnippets.length > 0) {
    const headersPath = join(distDir, config.headersFile ?? '_headers');
    if (!existsSync(headersPath)) {
      findings.push({ file: headersPath, rule: 'missing-headers-file', match: '_headers' });
    } else {
      const headersText = readFileSync(headersPath, 'utf8');
      for (const snippet of config.requiredHeadersSnippets) {
        if (!headersText.includes(snippet)) {
          findings.push({ file: '_headers', rule: 'missing-required-header-rule', match: snippet });
        }
      }
    }
  }

  let totalImages = 0;
  let totalInternalLinks = 0;
  let totalJsonLd = 0;

  for (const { relFile, page } of pages) {
    if (page.isRedirect) continue;

    totalImages += page.images.length;
    totalJsonLd += page.jsonLdBlocks.length;
    totalInternalLinks += page.links.filter((h) => h.startsWith('/') && !h.startsWith('//')).length;

    findings.push(
      ...checkStructuredDataAndHtml(page, {
        distDir,
        redirects,
        snapshotPrefix: config.snapshotUrlPrefix,
        requireAbsoluteJsonLdUrls: config.requireAbsoluteJsonLdUrls,
      }),
    );

    const isSnapshot = config.snapshotUrlPrefix ? relFile.startsWith(config.snapshotUrlPrefix) : false;
    if (isSnapshot) {
      findings.push(
        ...checkProhibitedLanguage(page.fullVisibleText, {
          file: relFile,
          scope: 'public-snapshot',
        }),
      );
      continue;
    }

    findings.push(
      ...checkProhibitedLanguage(page.visibleProseWithoutCode, {
        file: relFile,
        scope: 'public-copy',
        checkEmDash: true,
        extraPatterns: config.extraProhibitedPatterns,
      }),
    );
    findings.push(
      ...checkAustralianEnglish(page.visibleProseWithoutCode, {
        file: relFile,
        allowlist: config.allowlist,
      }),
    );
    findings.push(
      ...checkJargon(page.visibleProseWithoutCode, {
        file: relFile,
        jargonRules: config.jargonRules,
      }),
    );
    findings.push(
      ...checkCommercialConsistency(page.visibleProseWithoutCode, {
        file: relFile,
        currencyPrefix: config.currencyPrefix,
        forbiddenClaimRules: config.forbiddenClaimRules,
      }),
    );
    findings.push(
      ...checkFaqDuplication(page.faqItems, page.nonFaqText, {
        file: relFile,
      }),
    );
  }

  return {
    findings,
    stats: {
      htmlFiles: pages.length,
      totalJsonLd,
      totalImages,
      totalInternalLinks,
    },
  };
}

/**
 * Run independent cross-model rubric review over built routes and optionally update attestation.
 */
export async function runIndependentReview(config, opts = {}) {
  const { reviewableRoutes } = collectBuiltRoutes(config);
  const attestationPath = resolve(config.rootDir, config.attestationPath);
  const authorModel = opts.authorModel ?? config.authorModel;
  const reviewerBackend = opts.reviewerBackend ?? config.reviewerBackend;
  const reviewerModel = opts.reviewerModel ?? config.reviewerModel;
  const concurrency = Math.max(1, Number(opts.concurrency ?? 4));

  assertCrossModelReviewer(authorModel, reviewerModel);

  let existing = { rubricVersion: RUBRIC_VERSION, routes: {} };
  if (existsSync(attestationPath)) {
    try {
      existing = JSON.parse(readFileSync(attestationPath, 'utf8'));
    } catch {
      existing = { rubricVersion: RUBRIC_VERSION, routes: {} };
    }
  }

  const routeFilter = opts.route ? new Set(opts.route.split(',').map((s) => s.trim())) : null;
  const targets = reviewableRoutes.filter((item) => {
    if (routeFilter && !routeFilter.has(item.route)) return false;
    if (opts.changedOnly) {
      const prev = existing.routes?.[item.route];
      if (
        prev &&
        prev.contentHash === item.contentHash &&
        prev.passed === true &&
        existing.rubricVersion === RUBRIC_VERSION
      ) {
        try {
          assertCrossModelReviewer(prev.authorModel, prev.reviewerModel);
          return false;
        } catch {
          return true;
        }
      }
    }
    return true;
  });

  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < targets.length) {
      const item = targets[cursor];
      cursor += 1;
      const review = await reviewRouteWithIndependentModel(item.page, {
        siteName: config.siteName,
        authorModel,
        reviewerBackend,
        reviewerModel,
      });
      const evaluation = evaluateRubricResult(review, {
        minScore: config.expectedMinPassScore,
        minAvg: config.expectedMinAvgScore,
      });
      const record = {
        route: item.route,
        contentHash: item.contentHash,
        authorModel,
        authorFamily: normalizeModelFamily(authorModel),
        reviewerBackend,
        reviewerModel,
        reviewerFamily: normalizeModelFamily(reviewerModel),
        rubricVersion: RUBRIC_VERSION,
        scores: review.scores,
        lowest: evaluation.lowest,
        avg: evaluation.avg,
        passed: evaluation.passed,
        blocking_issues: review.blocking_issues ?? [],
        suggested_fixes: review.suggested_fixes ?? [],
        summary: review.summary ?? '',
        reviewedAt: new Date().toISOString(),
      };
      results.push(record);

      if (opts.updateAttestation) {
        existing.rubricVersion = RUBRIC_VERSION;
        existing.routes = existing.routes ?? {};
        existing.routes[item.route] = {
          contentHash: record.contentHash,
          authorModel: record.authorModel,
          reviewerBackend: record.reviewerBackend,
          reviewerModel: record.reviewerModel,
          scores: record.scores,
          lowest: record.lowest,
          avg: record.avg,
          passed: record.passed,
          blocking_issues: record.blocking_issues,
          summary: record.summary,
          reviewedAt: record.reviewedAt,
        };
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, targets.length)) }, () => worker()));

  if (opts.updateAttestation) {
    // Prune routes that no longer exist in build
    const validSet = new Set(reviewableRoutes.map((r) => r.route));
    for (const key of Object.keys(existing.routes ?? {})) {
      if (!validSet.has(key)) delete existing.routes[key];
    }
    const sortedRoutes = Object.fromEntries(
      Object.entries(existing.routes ?? {}).sort(([a], [b]) => a.localeCompare(b)),
    );
    writeFileSync(
      attestationPath,
      `${JSON.stringify({ rubricVersion: RUBRIC_VERSION, routes: sortedRoutes }, null, 2)}\n`,
      'utf8',
    );
  }

  return {
    reviewedCount: results.length,
    totalReviewable: reviewableRoutes.length,
    results: results.sort((a, b) => a.route.localeCompare(b.route)),
  };
}
