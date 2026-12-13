import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { universalProfile } from './profiles/universal.mjs';
import { axionStudioProfile } from './profiles/axion-studio.mjs';
import { ventureProfile } from './profiles/venture.mjs';
import { smallBusinessProfile } from './profiles/small-business.mjs';

const PROFILES = {
  universal: universalProfile,
  'axion-studio': axionStudioProfile,
  venture: ventureProfile,
  'small-business': smallBusinessProfile,
};

/**
 * Resolve and merge a profile pack by name.
 * @param {'universal' | 'axion-studio' | 'venture' | 'small-business'} profileName
 */
export function resolveProfile(profileName = 'universal') {
  const specific = PROFILES[profileName];
  if (!specific) {
    throw new Error(`Unknown editorial-gate profile "${profileName}". Expected one of: ${Object.keys(PROFILES).join(', ')}`);
  }
  if (profileName === 'universal') return { ...universalProfile };

  return {
    id: specific.id,
    description: specific.description,
    currencyPrefix: specific.currencyPrefix ?? universalProfile.currencyPrefix,
    allowlist: [...(universalProfile.allowlist ?? []), ...(specific.allowlist ?? [])],
    extraProhibitedPatterns: [
      ...(universalProfile.extraProhibitedPatterns ?? []),
      ...(specific.extraProhibitedPatterns ?? []),
    ],
    jargonRules: [...(universalProfile.jargonRules ?? []), ...(specific.jargonRules ?? [])],
    forbiddenClaimRules: [
      ...(universalProfile.forbiddenClaimRules ?? []),
      ...(specific.forbiddenClaimRules ?? []),
    ],
    requireAbsoluteJsonLdUrls: specific.requireAbsoluteJsonLdUrls ?? universalProfile.requireAbsoluteJsonLdUrls,
  };
}

/**
 * Load editorial-gate.config.mjs (or defaults) from disk and merge with profile.
 * @param {string} [configPath]
 * @param {string} [cwd]
 */
export async function loadGateConfig(configPath, cwd = process.cwd()) {
  const resolvedPath = configPath
    ? resolve(cwd, configPath)
    : resolve(cwd, 'editorial-gate.config.mjs');

  if (configPath && !existsSync(resolvedPath)) throw new Error(`Missing editorial configuration: ${resolvedPath}`);
  let userConfig = {};
  if (existsSync(resolvedPath)) {
    const mod = await import(pathToFileURL(resolvedPath).href);
    userConfig = mod.default ?? mod;
  }

  const profile = resolveProfile(userConfig.profile ?? 'universal');

  return {
    rootDir: userConfig.rootDir ? resolve(cwd, userConfig.rootDir) : cwd,
    profile: profile.id,
    configFilePath: existsSync(resolvedPath) ? resolvedPath : null,
    attestationPublicKey: userConfig.attestationPublicKey ?? null,
    additionalHtml: userConfig.additionalHtml ?? {},
    siteName: userConfig.siteName ?? 'Website',
    siteUrl: userConfig.siteUrl ?? '',
    currencyPrefix: userConfig.currencyPrefix ?? profile.currencyPrefix,
    sourceGlobs: userConfig.sourceGlobs ?? ['src/pages', 'src/data', 'src/content', 'src/components'],
    publicCopyFiles: userConfig.publicCopyFiles ?? [],
    snapshotDir: userConfig.snapshotDir ?? null,
    snapshotUrlPrefix: userConfig.snapshotUrlPrefix ?? null,
    llmsTxtPath: userConfig.llmsTxtPath ?? null,
    distDir: userConfig.distDir ?? 'dist/client',
    astroConfigPath: userConfig.astroConfigPath ?? 'astro.config.mjs',
    headersFile: userConfig.headersFile ?? '_headers',
    requiredRedirects: userConfig.requiredRedirects ?? [],
    requiredHeadersSnippets: userConfig.requiredHeadersSnippets ?? [],
    attestationPath: userConfig.attestationPath ?? '.editorial-review-attestation.json',
    authorModel: userConfig.authorModel ?? process.env.EDITORIAL_AUTHOR_MODEL ?? 'gemini-4-neon',
    reviewerBackend: userConfig.reviewerBackend ?? process.env.EDITORIAL_REVIEWER_BACKEND ?? 'codex',
    reviewerModel: userConfig.reviewerModel ?? process.env.EDITORIAL_REVIEWER_MODEL ?? 'gpt-5.4-codex',
    allowlist: [...profile.allowlist, ...(userConfig.allowlist ?? [])],
    extraProhibitedPatterns: [
      ...profile.extraProhibitedPatterns,
      ...(userConfig.extraProhibitedPatterns ?? []),
    ],
    jargonRules: userConfig.jargonRules ?? profile.jargonRules,
    forbiddenClaimRules: [
      ...profile.forbiddenClaimRules,
      ...(userConfig.forbiddenClaimRules ?? []),
    ],
    requireAbsoluteJsonLdUrls: userConfig.requireAbsoluteJsonLdUrls ?? profile.requireAbsoluteJsonLdUrls,
    commercialRegistry: userConfig.commercialRegistry ?? [],
    skipReviewPaths: userConfig.skipReviewPaths ?? [],
    expectedMinPassScore: userConfig.expectedMinPassScore ?? 4,
    expectedMinAvgScore: userConfig.expectedMinAvgScore ?? 4.2,
  };
}
