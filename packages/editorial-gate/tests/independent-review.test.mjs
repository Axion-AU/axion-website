import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildReviewPrompt, parseReviewerJson, signAttestationRecord, verifyAttestationFile, assertCrossModelReviewer } from '../src/reviewer/independent-review.mjs';
import { runIndependentReview } from '../src/index.mjs';
import { RUBRIC_DIMENSIONS, RUBRIC_VERSION } from '../src/reviewer/rubric.mjs';
import { computeReviewFingerprint, computeRouteContentHash } from '../src/hash.mjs';

const cleanReview = {
  passed: true,
  scores: Object.fromEntries(RUBRIC_DIMENSIONS.map(({ key }) => [key, 5])),
  blocking_issues: [],
  suggested_fixes: [],
  summary: 'Clear and useful.',
};

test('author family lists must all differ from the independent reviewer', () => {
  assert.doesNotThrow(() => assertCrossModelReviewer('gemini-4-neon,openai/gpt-6', 'opencode-go/claude-haiku-5-5'));
  assert.throws(() => assertCrossModelReviewer('gemini-4-neon,openai/gpt-6', 'gpt-6.1-terra'), /distinct model families/);
});

test('review prompt contains the entire extracted payload without silent truncation', () => {
  const longCopy = 'reader evidence '.repeat(5_000);
  const payload = { route: 'writing/large.html', nonFaqText: longCopy, faqItems: [], jsonLdBlocks: [], chromeText: '© 2026 Axion Ventures' };
  const prompt = buildReviewPrompt(payload, 'Axion');
  assert.ok(prompt.includes(longCopy));
  assert.ok(prompt.includes('COMPLETE EXTRACTED REVIEW PAYLOAD'));
  assert.ok(prompt.includes('© 2026 Axion Ventures'));
  assert.equal(prompt.includes('© YEAR'), false);
});

test('attestations require a valid signature and current review fingerprint', () => {
  const rootDir = process.cwd();
  const config = {
    rootDir,
    configFilePath: null,
    attestationPublicKey: '',
    profile: 'universal',
    siteName: 'Test',
  };
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  config.attestationPublicKey = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const reviewFingerprint = computeReviewFingerprint(config);
  const page = { route: 'about.html', title: 'About', nonFaqText: 'About this service.' };
  const route = { route: page.route, contentHash: computeRouteContentHash(page) };
  const record = {
    route: page.route,
    contentHash: route.contentHash,
    authorModel: 'gemini-4-neon',
    authorFamily: 'google',
    authorFamilies: ['google'],
    reviewerBackend: 'opencode',
    reviewerModel: 'opencode-go/claude-haiku-5-5',
    reviewerFamily: 'anthropic',
    ...cleanReview,
    lowest: 5,
    avg: 5,
    rubricVersion: RUBRIC_VERSION,
    reviewFingerprint,
    reviewedAt: new Date(0).toISOString(),
  };
  record.signature = signAttestationRecord(record, privateKey.export({ type: 'pkcs8', format: 'pem' }).toString());
  const dir = mkdtempSync(join(tmpdir(), 'editorial-attestation-test-'));
  const file = join(dir, 'attestation.json');
  try {
    const save = (entry) => writeFileSync(file, JSON.stringify({ rubricVersion: RUBRIC_VERSION, reviewFingerprint, routes: { [route.route]: entry } }));
    save(record);
    assert.deepEqual(verifyAttestationFile(file, [route], {}, config), []);
    const changed = { ...record, summary: 'Forged pass' };
    save(changed);
    assert.ok(verifyAttestationFile(file, [route], {}, config).some((error) => error.includes('signature')));
    save(record);
    assert.ok(verifyAttestationFile(file, [route], {}, { ...config, attestationPublicKey: 'wrong key' }).some((error) => error.includes('fingerprint') || error.includes('signature')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('parseReviewerJson accepts plain or fenced JSON and rejects malformed text', () => {
  assert.deepEqual(parseReviewerJson('{"passed":true}'), { passed: true });
  assert.deepEqual(parseReviewerJson('```json\n{"passed":true}\n```'), { passed: true });
  assert.throws(() => parseReviewerJson('not json'));
});

test('runIndependentReview validates reviewer output and writes signed attestations', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const dir = mkdtempSync(join(tmpdir(), 'editorial-run-review-test-'));
  const distDir = join(dir, 'dist');
  const keyFile = join(dir, 'private.pem');
  const attestationPath = join(dir, '.editorial-review-attestation.json');
  const prevKeyEnv = process.env.EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE;
  const prevCmdEnv = process.env.EDITORIAL_REVIEWER_CMD;

  try {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(distDir, { recursive: true });
    writeFileSync(
      join(distDir, 'index.html'),
      '<!doctype html><html><head><title>Home | Example</title><meta name="description" content="Plain-English summary for Australian readers evaluating Example."></head><body><main><h1>Example Service</h1><p>Clear service overview for buyers.</p></main></body></html>',
      'utf8',
    );
    writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(), 'utf8');
    const reviewFile = join(dir, 'review.json');
    writeFileSync(reviewFile, JSON.stringify(cleanReview), 'utf8');
    process.env.EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE = keyFile;
    process.env.EDITORIAL_REVIEWER_CMD = `cat "${reviewFile}"`;

    const config = {
      rootDir: dir,
      configFilePath: null,
      distDir: 'dist',
      attestationPath: '.editorial-review-attestation.json',
      attestationPublicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
      profile: 'universal',
      siteName: 'Example',
      authorModel: 'gemini-4-neon',
      reviewerBackend: 'cmd',
      reviewerModel: 'opencode-go/claude-haiku-5-5',
      expectedMinPassScore: 4,
      expectedMinAvgScore: 4.2,
    };

    const summary = await runIndependentReview(config, { updateAttestation: true, concurrency: 1 });
    assert.equal(summary.reviewedCount, 1);
    assert.equal(summary.results[0].passed, true);
    const errors = verifyAttestationFile(
      attestationPath,
      [{ route: 'index.html', contentHash: summary.results[0].contentHash }],
      { minScore: 4, minAvg: 4.2 },
      config,
    );
    assert.deepEqual(errors, []);
  } finally {
    if (prevKeyEnv === undefined) delete process.env.EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE;
    else process.env.EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE = prevKeyEnv;
    if (prevCmdEnv === undefined) delete process.env.EDITORIAL_REVIEWER_CMD;
    else process.env.EDITORIAL_REVIEWER_CMD = prevCmdEnv;
    rmSync(dir, { recursive: true, force: true });
  }
});
