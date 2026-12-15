import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import {
  auditEditorialText as baseAuditEditorialText,
  loadGateConfig,
  runSourceChecks,
} from '../packages/editorial-gate/src/index.mjs';

/**
 * Audit one document string against Axion's editorial and internal-boundary rules.
 * Kept as a stable named export for tests and downstream tooling.
 * @param {string} text
 * @param {{ file?: string; scope?: 'writing-post' | 'public-snapshot' | 'public-copy' }} [opts]
 */
export function auditEditorialText(text, opts = {}) {
  return baseAuditEditorialText(text, {
    profile: 'axion-studio',
    ...opts,
  });
}

async function runCli() {
  const config = await loadGateConfig(resolve(fileURLToPath(new URL('..', import.meta.url)), 'editorial-gate.config.mjs'));
  const { findings, checkedCount } = runSourceChecks(config);

  if (findings.length > 0) {
    for (const f of findings) {
      const extra = f.message ? ` — ${f.message}` : f.suggestion ? ` (use "${f.suggestion}")` : '';
      console.error(`[FAIL] ${f.file} [${f.rule}]: ${JSON.stringify(f.match)}${extra}`);
    }
    process.exit(1);
  }

  console.log(`Editorial quality gate (${config.profile}) passed: ${checkedCount} files checked.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
