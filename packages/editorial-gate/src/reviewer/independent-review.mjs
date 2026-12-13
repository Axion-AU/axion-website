import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RUBRIC_DIMENSIONS, RUBRIC_VERSION, REVIEW_OUTPUT_SCHEMA, evaluateRubricResult } from './rubric.mjs';

/**
 * Map a model identifier to its provider family so same-family self-review is refused.
 * @param {string} modelName
 * @returns {string}
 */
export function normalizeModelFamily(modelName) {
  const name = String(modelName ?? '').trim().toLowerCase();
  if (!name) return 'unknown';
  if (/(?:gemini|palm|bard|neon|carbon|hydrogen|argon)/.test(name)) return 'google';
  if (/(?:gpt|codex|o1|o3|o4|openai)/.test(name)) return 'openai';
  if (/(?:claude|opus|sonnet|haiku|anthropic)/.test(name)) return 'anthropic';
  if (/(?:llama|meta)/.test(name)) return 'meta';
  if (/(?:mistral|mixtral)/.test(name)) return 'mistral';
  return name.split(/[-_/:]/)[0] || name;
}

/**
 * Enforce strict independence: author and reviewer must belong to different model families.
 * @param {string} authorModel
 * @param {string} reviewerModel
 */
export function assertCrossModelReviewer(authorModel, reviewerModel) {
  const authorFamily = normalizeModelFamily(authorModel);
  const reviewerFamily = normalizeModelFamily(reviewerModel);
  if (
    !authorModel ||
    !reviewerModel ||
    authorModel.trim().toLowerCase() === reviewerModel.trim().toLowerCase() ||
    authorFamily === 'unknown' ||
    reviewerFamily === 'unknown' ||
    authorFamily === reviewerFamily
  ) {
    throw new Error(
      `Independent editorial review requires distinct model families (got author="${authorModel}" [${authorFamily}] and reviewer="${reviewerModel}" [${reviewerFamily}]).`,
    );
  }
  return { authorFamily, reviewerFamily };
}

function runSubprocess(cmd, args, stdinText, timeoutMs = 120_000) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error(`Reviewer command timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    child.stdout.on('data', (d) => {
      stdout += d.toString('utf8');
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString('utf8');
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`Reviewer "${cmd}" exited ${code}: ${stderr.slice(0, 600)}`));
        return;
      }
      resolvePromise({ stdout, stderr });
    });

    child.stdin.write(stdinText);
    child.stdin.end();
  });
}

function buildReviewPrompt(pagePayload, siteName) {
  const rubricText = RUBRIC_DIMENSIONS.map(
    (d, i) => `${i + 1}. ${d.key} (${d.label}): ${d.criteria}`,
  ).join('\n');

  const compactJsonLd = (pagePayload.jsonLdBlocks ?? []).map((b) => ({
    '@type': b?.['@type'],
    name: b?.name,
    headline: b?.headline,
    description: b?.description,
    mainEntityCount: Array.isArray(b?.mainEntity) ? b.mainEntity.length : undefined,
  }));

  const faqPreview =
    pagePayload.faqItems && pagePayload.faqItems.length > 0
      ? pagePayload.faqItems.map((f, i) => `Q${i + 1}: ${f.question}\nA${i + 1}: ${f.answer}`).join('\n\n')
      : '(none)';

  const headingsPreview =
    Array.isArray(pagePayload.headings) && pagePayload.headings.length > 0
      ? pagePayload.headings.map((h) => `${h.level}: ${h.text}`).join(' | ')
      : '(none)';

  return [
    `You are an independent senior Australian editorial reviewer auditing a public web page for "${siteName}".`,
    `Evaluate ONLY the extracted page content below against the 7-dimension editorial rubric (score 1-5 each).`,
    `Be strict: flag ANY defensive disclaimers ("this page publishes no..."), internal operating instructions, repo/script leaks, awkward personal disclosures, unexplained internal jargon, copy-pasted or tautological FAQs, em-dash connectors, cliché "not X, but Y" AI tells, US spellings, or pricing/claim confusion.`,
    `Do NOT fail legitimate legal/scope boundaries stated plainly once (e.g. Nexus not authorised to take deposits / offer financial products; assessments not certifying live safety; ADM checker not legal advice).`,
    '',
    'RUBRIC:',
    rubricText,
    '',
    `ROUTE: ${pagePayload.route}`,
    `TITLE: ${pagePayload.title ?? ''}`,
    `META DESCRIPTION: ${pagePayload.metaDescription ?? ''}`,
    `H1: ${(pagePayload.h1Texts ?? []).join(' | ')}`,
    `HEADINGS: ${headingsPreview.slice(0, 4000)}`,
    `JSON-LD SUMMARY: ${JSON.stringify(compactJsonLd)}`,
    '',
    'MAIN BODY TEXT:',
    String(pagePayload.nonFaqText ?? pagePayload.visibleText ?? '').slice(0, 40000),
    '',
    'FAQ ITEMS:',
    faqPreview.slice(0, 8000),
    '',
    'Return ONLY valid JSON matching the required schema.',
  ].join('\n');
}

/**
 * Invoke an independent LLM reviewer backend for one extracted route payload.
 * @param {any} pagePayload
 * @param {{
 *   siteName: string;
 *   authorModel: string;
 *   reviewerBackend: 'codex' | 'agy' | 'cmd';
 *   reviewerModel: string;
 * }} opts
 */
export async function reviewRouteWithIndependentModel(pagePayload, opts) {
  assertCrossModelReviewer(opts.authorModel, opts.reviewerModel);
  const prompt = buildReviewPrompt(pagePayload, opts.siteName);

  if (opts.reviewerBackend === 'codex') {
    const dir = mkdtempSync(join(tmpdir(), 'editorial-review-'));
    const schemaFile = join(dir, 'schema.json');
    const outFile = join(dir, 'out.json');
    try {
      writeFileSync(schemaFile, JSON.stringify(REVIEW_OUTPUT_SCHEMA, null, 2), 'utf8');
      await runSubprocess(
        'codex',
        ['exec', '--ephemeral', '--sandbox', 'read-only', '--output-schema', schemaFile, '-o', outFile, '-'],
        prompt,
        180_000,
      );
      return JSON.parse(readFileSync(outFile, 'utf8'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  if (opts.reviewerBackend === 'agy') {
    const { stdout } = await runSubprocess(
      'agy',
      [
        '-p',
        '--disable-slash-commands',
        '--model',
        opts.reviewerModel,
        '--output-format',
        'json',
        '--json-schema',
        JSON.stringify(REVIEW_OUTPUT_SCHEMA),
      ],
      prompt,
      180_000,
    );
    const parsed = JSON.parse(stdout);
    return parsed.result && typeof parsed.result === 'object' ? parsed.result : parsed;
  }

  if (opts.reviewerBackend === 'cmd') {
    const cmdStr = process.env.EDITORIAL_REVIEWER_CMD;
    if (!cmdStr) throw new Error('EDITORIAL_REVIEWER_CMD must be set when reviewerBackend="cmd".');
    const { stdout } = await runSubprocess('sh', ['-c', cmdStr], prompt, 120_000);
    return JSON.parse(stdout);
  }

  throw new Error(`Unsupported reviewerBackend: ${opts.reviewerBackend}`);
}

/**
 * Verify a route attestation map against current built route hashes.
 * @param {string} attestationPath
 * @param {{ route: string; contentHash: string }[]} currentRoutes
 * @param {{ minScore?: number; minAvg?: number }} [thresholds]
 */
export function verifyAttestationFile(attestationPath, currentRoutes, thresholds = {}) {
  const errors = [];
  if (!existsSync(attestationPath)) {
    return [`Missing editorial review attestation file: ${attestationPath}`];
  }

  let data;
  try {
    data = JSON.parse(readFileSync(attestationPath, 'utf8'));
  } catch (err) {
    return [`Invalid JSON in attestation file ${attestationPath}: ${err.message}`];
  }

  if (data.rubricVersion !== RUBRIC_VERSION) {
    errors.push(`Attestation rubricVersion "${data.rubricVersion}" does not match current "${RUBRIC_VERSION}".`);
  }

  const routes = data.routes ?? {};
  for (const { route, contentHash } of currentRoutes) {
    const entry = routes[route];
    if (!entry) {
      errors.push(`${route}: missing independent editorial review attestation`);
      continue;
    }
    if (entry.contentHash !== contentHash) {
      errors.push(`${route}: content changed since last independent editorial review (hash mismatch)`);
      continue;
    }
    try {
      assertCrossModelReviewer(entry.authorModel, entry.reviewerModel);
    } catch (err) {
      errors.push(`${route}: ${err.message}`);
      continue;
    }
    const evalRes = evaluateRubricResult(entry, thresholds);
    if (!evalRes.passed) {
      errors.push(
        `${route}: failed rubric review (lowest=${evalRes.lowest}, avg=${evalRes.avg}, blocking=${evalRes.blocking.length})`,
      );
    }
  }

  return errors;
}
