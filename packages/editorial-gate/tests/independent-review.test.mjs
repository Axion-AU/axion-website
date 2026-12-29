import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildReviewPrompt, parseReviewerJson, assertCrossModelReviewer } from '../src/reviewer/independent-review.mjs';
import { runIndependentReview } from '../src/index.mjs';
import { RUBRIC_DIMENSIONS } from '../src/reviewer/rubric.mjs';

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
  assert.match(prompt, /Zero-Context Test/);
  assert.match(prompt, /opening viewport first/);
  assert.match(prompt, /brief, research pack, implementation history or author rationale/);
  assert.match(prompt, /product identification, category clarity, functional clarity, audience clarity, value clarity and contextual dependency/);
  assert.match(prompt, /stylistic slop/i);
  assert.match(prompt, /semantic slop/i);
  assert.match(prompt, /do not demand a fixed headline formula/i);
});

test('parseReviewerJson accepts plain or fenced JSON and rejects malformed text', () => {
  assert.deepEqual(parseReviewerJson('{"passed":true}'), { passed: true });
  assert.deepEqual(parseReviewerJson('```json\n{"passed":true}\n```'), { passed: true });
  assert.throws(() => parseReviewerJson('not json'));
});

test('runIndependentReview validates reviewer output without signing or persisting an attestation', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'editorial-run-review-test-'));
  const distDir = join(dir, 'dist');
  const prevCmdEnv = process.env.EDITORIAL_REVIEWER_CMD;

  try {
    mkdirSync(distDir, { recursive: true });
    writeFileSync(
      join(distDir, 'index.html'),
      '<!doctype html><html><head><title>Home | Example</title><meta name="description" content="Plain-English summary for Australian readers evaluating Example."></head><body><main><h1>Example Service</h1><p>Clear service overview for buyers.</p></main></body></html>',
      'utf8',
    );
    const reviewFile = join(dir, 'review.json');
    writeFileSync(reviewFile, JSON.stringify(cleanReview), 'utf8');
    process.env.EDITORIAL_REVIEWER_CMD = `cat "${reviewFile}"`;

    const config = {
      rootDir: dir,
      configFilePath: null,
      distDir: 'dist',
      profile: 'universal',
      siteName: 'Example',
      authorModel: 'gemini-4-neon',
      reviewerBackend: 'cmd',
      reviewerModel: 'opencode-go/claude-haiku-5-5',
      expectedMinPassScore: 4,
      expectedMinAvgScore: 4.2,
    };

    const summary = await runIndependentReview(config, { concurrency: 1 });
    assert.equal(summary.reviewedCount, 1);
    assert.equal(summary.results[0].passed, true);
    assert.equal(summary.results[0].signature, undefined);
    assert.equal(existsSync(join(dir, '.editorial-review-attestation.json')), false);
  } finally {
    if (prevCmdEnv === undefined) delete process.env.EDITORIAL_REVIEWER_CMD;
    else process.env.EDITORIAL_REVIEWER_CMD = prevCmdEnv;
    rmSync(dir, { recursive: true, force: true });
  }
});
