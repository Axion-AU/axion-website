#!/usr/bin/env node
/**
 * Editorial gate for EmDash-managed content.
 *
 * The build-time source gate (scripts/check-editorial-quality.mjs) cannot
 * see content stored in D1, so published/draft writing entries are audited
 * here through the EmDash MCP API with the same deterministic rules
 * (auditEditorialText). Run BEFORE publishing (drafts included), as part
 * of the editorial workflow in docs/emdash-integration.md. This gate is
 * necessary but not sufficient: the content-production gate in AGENTS.md
 * (humanizer/copywriting/copy-editing skills + independent non-author
 * review) still applies before publish.
 *
 * Usage:
 *   EMDASH_BASE_URL=https://axion-ventures-staging.finneh.workers.dev \
 *   EMDASH_PAT=ec_pat_... node scripts/emdash-check-editorial.mjs [--collection writing or policy]
 *
 * The PAT must belong to a user with content:read (and, for drafts,
 * content:read_drafts permission via role). Stallard's integration user is
 * least-privilege Author with content:read, content:write, media:read,
 * media:write only. See docs/emdash-integration.md.
 */
import { auditEditorialText } from './check-editorial-quality.mjs';

const baseUrl = process.env.EMDASH_BASE_URL ?? 'http://localhost:4399';
const token = process.env.EMDASH_PAT;
const collectionArg = process.argv.indexOf('--collection');
const collection = collectionArg >= 0 ? process.argv[collectionArg + 1] : 'writing';

if (!token) {
  console.error('EMDASH_PAT is required (least-privilege PAT; create in EmDash admin).');
  process.exit(2);
}

async function mcpCall(method, params) {
  const res = await fetch(`${baseUrl}/_emdash/api/mcp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`MCP ${method} HTTP ${res.status}: ${text.slice(0, 300)}`);
  for (const line of text.split('\n')) {
    if (line.startsWith('data:')) return JSON.parse(line.slice(5));
  }
  return JSON.parse(text);
}

async function tool(name, args) {
  const reply = await mcpCall('tools/call', { name, arguments: args });
  const result = reply.result ?? {};
  const text = (result.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  if (result.isError) throw new Error(`${name} failed: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

/** Flatten a Portable Text body (incl. axion custom blocks) to plain text. */
function bodyText(blocks) {
  const parts = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.text === 'string') parts.push(node.text);
    if (Array.isArray(node.children)) node.children.forEach(walk);
    if (Array.isArray(node.headers)) parts.push(...node.headers);
    if (Array.isArray(node.rows)) for (const row of node.rows) if (Array.isArray(row)) parts.push(...row);
    for (const key of ['title', 'focus', 'summary']) {
      if (typeof node[key] === 'string' && node._type === 'axionCompare') parts.push(node[key]);
    }
  };
  (Array.isArray(blocks) ? blocks : []).forEach(walk);
  return parts.join('\n');
}

const list = await tool('content_list', { collection, limit: 100 });
const items = Array.isArray(list.items) ? list.items : [];
console.log(`Checking ${items.length} entr${items.length === 1 ? 'y' : 'ies'} in "${collection}" at ${baseUrl}`);

let failures = 0;
for (const item of items) {
  const id = item.id ?? item.slug;
  const full = await tool('content_get', { collection, id });
  const entry = full.item ?? full;
  const data = entry.data ?? {};
  const label = `${collection}/${entry.slug ?? id} (${entry.status ?? 'unknown'})`;
  const commitmentParagraphs = (Array.isArray(data.commitments) ? data.commitments : [])
    .map((c) => (typeof c === 'string' ? c : c?.paragraph ?? c?.text ?? ''))
    .filter((t) => typeof t === 'string' && t.length > 0);
  const texts = collection === 'policy'
    ? [
        data.title,
        data.summary,
        data.seo_description,
        data.owner,
        data.version,
        ...commitmentParagraphs,
        data.aims,
        ...(Array.isArray(data.faq_items) ? data.faq_items.flatMap((i) => [i.question, i.answer]) : []),
      ].filter((t) => typeof t === 'string' && t.length > 0)
    : [
        data.title,
        data.description,
        data.faq_heading,
        data.faq_intro,
        ...(Array.isArray(data.faq_items) ? data.faq_items.flatMap((i) => [i.question, i.answer]) : []),
        bodyText(data.body),
      ].filter((t) => typeof t === 'string' && t.length > 0);
  for (const text of texts) {
    const findings = auditEditorialText(text, { scope: collection === 'policy' ? 'public-copy' : 'writing-post' });
    for (const f of findings) {
      failures++;
      const extra = f.message ? ` — ${f.message}` : f.suggestion ? ` (use "${f.suggestion}")` : '';
      console.error(`[FAIL] ${label} [${f.rule}]: ${JSON.stringify(f.match)}${extra}`);
    }
  }
}

if (failures > 0) {
  console.error(`Editorial gate (EmDash) FAILED: ${failures} finding(s). Do not publish until resolved.`);
  process.exit(1);
}
console.log(`Editorial gate (EmDash/${collection}) passed: ${items.length} entries checked.`);
