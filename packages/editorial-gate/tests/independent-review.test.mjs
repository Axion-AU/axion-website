import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildReviewPrompt, signAttestationRecord, verifyAttestationFile } from '../src/reviewer/independent-review.mjs';
import { RUBRIC_DIMENSIONS, RUBRIC_VERSION } from '../src/reviewer/rubric.mjs';
import { computeReviewFingerprint, computeRouteContentHash } from '../src/hash.mjs';
import { assertCrossModelReviewer } from '../src/reviewer/independent-review.mjs';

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
  const payload = { route: 'writing/large.html', nonFaqText: longCopy, faqItems: [], jsonLdBlocks: [] };
  const prompt = buildReviewPrompt(payload, 'Axion');
  assert.ok(prompt.includes(longCopy));
  assert.ok(prompt.includes('COMPLETE EXTRACTED REVIEW PAYLOAD'));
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
