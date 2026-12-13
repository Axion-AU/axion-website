#!/usr/bin/env node
import { resolve } from 'node:path';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  collectBuiltRoutes,
  loadGateConfig,
  runBuiltChecks,
  runIndependentReview,
  runSourceChecks,
  verifyAttestationFile,
} from './index.mjs';

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const [rawKey, inlineVal] = arg.slice(2).split('=');
      if (inlineVal !== undefined) {
        flags[rawKey] = inlineVal;
      } else if (argv[i + 1] && !argv[i + 1].startsWith('--')) {
        flags[rawKey] = argv[i + 1];
        i += 1;
      } else {
        flags[rawKey] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { command: positional[0] ?? 'help', flags };
}

function printFindings(findings) {
  for (const f of findings) {
    const msg = f.message ? ` — ${f.message}` : f.suggestion ? ` (use "${f.suggestion}")` : '';
    console.error(`[FAIL] ${f.file} [${f.rule}]: ${JSON.stringify(f.match)}${msg}`);
  }
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const config = await loadGateConfig(flags.config);

  if (command === 'check-source') {
    const { findings, checkedCount } = runSourceChecks(config);
    if (findings.length > 0) {
      printFindings(findings);
      process.exit(1);
    }
    console.log(`Editorial source gate (${config.profile}) passed: ${checkedCount} files checked.`);
    return;
  }

  if (command === 'check-built') {
    const { findings, stats } = runBuiltChecks(config);
    if (findings.length > 0) {
      printFindings(findings);
      process.exit(1);
    }
    console.log(
      `Built-site editorial gate (${config.profile}) passed: ${stats.htmlFiles} HTML files, ${stats.totalJsonLd} JSON-LD scripts, ${stats.totalImages} images, ${stats.totalInternalLinks} internal links verified.`,
    );
    return;
  }

  if (command === 'review') {
    const res = await runIndependentReview(config, {
      changedOnly: Boolean(flags.changed),
      updateAttestation: Boolean(flags['update-attestation']),
      route: typeof flags.route === 'string' ? flags.route : undefined,
      authorModel: typeof flags['author-model'] === 'string' ? flags['author-model'] : undefined,
      reviewerBackend: typeof flags['reviewer-backend'] === 'string' ? flags['reviewer-backend'] : undefined,
      reviewerModel: typeof flags['reviewer-model'] === 'string' ? flags['reviewer-model'] : undefined,
      concurrency: flags.concurrency ? Number(flags.concurrency) : 4,
    });

    const failed = res.results.filter((r) => !r.passed);
    for (const r of res.results) {
      const status = r.passed ? 'PASS' : 'FAIL';
      console.log(`[${status}] ${r.route} (avg=${r.avg}, lowest=${r.lowest}) — ${r.summary}`);
      for (const issue of r.blocking_issues) {
        console.log(`  - [${issue.dimension}] "${issue.quote}" -> ${issue.reason} | Fix: ${issue.fix}`);
      }
    }
    console.log(`Independent review finished: ${res.reviewedCount} reviewed (${failed.length} failed), ${res.totalReviewable} total routes.`);
    if (failed.length > 0) process.exit(1);
    return;
  }

  if (command === 'verify-attestation') {
    const { reviewableRoutes } = collectBuiltRoutes(config);
    const attestationPath = resolve(config.rootDir, config.attestationPath);
    const errors = verifyAttestationFile(attestationPath, reviewableRoutes, {
      minScore: config.expectedMinPassScore,
      minAvg: config.expectedMinAvgScore,
    }, config);
    if (errors.length > 0) {
      for (const err of errors) console.error(`[FAIL] ${err}`);
      process.exit(1);
    }
    console.log(`Independent editorial attestation verified: ${reviewableRoutes.length} routes match hashes and rubric thresholds.`);
    return;
  }

  console.log(`Usage: axion-editorial-gate <check-source|check-built|review|verify-attestation> [--config path] [--changed] [--all] [--update-attestation]`);
  if (command !== 'help') process.exit(1);
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
