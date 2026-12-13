import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadGateConfig, runBuiltChecks } from '../packages/editorial-gate/src/index.mjs';

async function main() {
  const config = await loadGateConfig(resolve(fileURLToPath(new URL('..', import.meta.url)), 'editorial-gate.config.mjs'));
  const { findings, stats } = runBuiltChecks(config);

  if (findings.length > 0) {
    for (const f of findings) {
      const extra = f.message ? ` — ${f.message}` : f.suggestion ? ` (use "${f.suggestion}")` : '';
      console.error(`[FAIL] ${f.file} [${f.rule}]: ${JSON.stringify(f.match)}${extra}`);
    }
    process.exit(1);
  }

  console.log(
    `Built-site integrity & editorial gate passed: ${stats.htmlFiles} HTML files, ${stats.totalJsonLd} JSON-LD scripts, ${stats.totalImages} images, ${stats.totalInternalLinks} internal links verified.`,
  );
}

main();
