#!/usr/bin/env node
/**
 * Generate seed/policies.json for the EmDash `policy` collection (singular slug, as created in production) from
 * the frozen migration source in src/data/policies.ts.
 *
 * Run with:
 *   node --experimental-strip-types scripts/emdash-generate-policies-seed.mjs
 *
 * Output is a deterministic content list for draft creation through the
 * EmDash MCP or admin. Slugs are explicit and must be reused verbatim so
 * public URLs (/policies/<slug>) never change. Governance values were set
 * by the founder on 2026-12-16: owner Ethan Cornwill, effective and last
 * reviewed dates 2026-12-16. No version field exists. The founder decided
 * a version label is not necessary. Last updated date renders publicly.
 *
 * The policies collection schema itself must be created by an EmDash
 * administrator. The least-privilege agent PAT cannot create schemas.
 * See docs/emdash-integration.md and the policy migration runbook in the
 * operations repository.
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await import(pathToFileURL(resolve(root, 'src/data/policies.ts')).href);
const policies = source.policies;

const entries = policies.map((policy, index) => ({
  slug: policy.slug,
  status: 'draft',
  data: {
    display_order: index + 1,
    title: policy.title,
    summary: policy.summary,
    seo_description: policy.seoDescription,
    owner: 'Ethan Cornwill',
    effective_date: '2026-12-16',
    last_reviewed_date: '2026-12-16',
    next_review_date: null,
    commitments: policy.commitments.map((paragraph) => ({ paragraph })),
    aims: policy.aims ?? null,
    faq_items: policy.faq.map((entry) => ({ question: entry.question, answer: entry.answer })),
    change_notes: null,
  },
}));

const outPath = resolve(root, 'seed/policies.json');
writeFileSync(outPath, `${JSON.stringify({
  collection: 'policy',
  source: 'src/data/policies.ts (frozen migration source)',
  generatedBy: 'scripts/emdash-generate-policies-seed.mjs',
  todo: [
    'Create every entry as a draft with the explicit slug above. Never derive a slug from a changed title.',
    'Run the editorial gate and independent review before publishing any entry.',
  ],
  entries,
}, null, 2)}\n`, 'utf8');

console.log(`Wrote ${entries.length} draft policy entries to seed/policies.json`);
for (const entry of entries) {
  console.log(`- ${entry.slug}: ${entry.data.commitments.length} commitments, ${entry.data.faq_items.length} FAQ items`);
}
