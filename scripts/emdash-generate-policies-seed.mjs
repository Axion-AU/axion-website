#!/usr/bin/env node
/**
 * Generate seed/policies.json for the EmDash `policies` collection from
 * the frozen migration source in src/data/policies.ts.
 *
 * Run with:
 *   node --experimental-strip-types scripts/emdash-generate-policies-seed.mjs
 *
 * Output is a deterministic content list for draft creation through the
 * EmDash MCP or admin. Slugs are explicit and must be reused verbatim so
 * public URLs (/policies/<slug>) never change. Governance fields (owner,
 * version, effective_date, last_reviewed_date, next_review_date) are
 * emitted as null with a TODO list: they must be supplied by the
 * accountable owner before any entry is published. Do not invent them.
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
    owner: null,
    version: null,
    effective_date: null,
    last_reviewed_date: null,
    next_review_date: null,
    commitments: policy.commitments.map((paragraph) => ({ paragraph })),
    aims: policy.aims ?? null,
    faq_items: policy.faq.map((entry) => ({ question: entry.question, answer: entry.answer })),
    change_notes: null,
  },
}));

const outPath = resolve(root, 'seed/policies.json');
writeFileSync(outPath, `${JSON.stringify({
  collection: 'policies',
  source: 'src/data/policies.ts (frozen migration source)',
  generatedBy: 'scripts/emdash-generate-policies-seed.mjs',
  todo: [
    'Supply owner, version, effective_date, and last_reviewed_date for every entry before publishing.',
    'Create the policies collection schema as an EmDash administrator.',
    'Create every entry as a draft with the explicit slug above. Never derive a slug from a changed title.',
    'Run the editorial gate and independent review before publishing any entry.',
  ],
  entries,
}, null, 2)}\n`, 'utf8');

console.log(`Wrote ${entries.length} draft policy entries to seed/policies.json`);
for (const entry of entries) {
  console.log(`- ${entry.slug}: ${entry.data.commitments.length} commitments, ${entry.data.faq_items.length} FAQ items`);
}
