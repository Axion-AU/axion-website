import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const demo = readFileSync(new URL('../src/lib/forecourt-receipt-check.html', import.meta.url), 'utf8');
const landing = readFileSync(new URL('../src/pages/forecourt-receipt-check.astro', import.meta.url), 'utf8');
const block = demo.match(/<script>([\s\S]*?)<\/script>/)[1];
const targets = demo.match(/<textarea id="targets"[^>]*>([\s\S]*?)<\/textarea>/)[1];
const receipts = demo.match(/<textarea id="receipts"[^>]*>([\s\S]*?)<\/textarea>/)[1];
function render(expected = targets, recorded = receipts) {
  const fields = { targets: { value: expected }, receipts: { value: recorded }, out: {}, run: { click() { this.onclick(); } } };
  runInNewContext(block, { document: { getElementById: (id) => fields[id] } });
  return fields.out.textContent;
}

test('fictional sample distinguishes missing and pending rows', () => {
  assert.match(render(), /^4 of 6 expected rows marked confirmed\.\nPending receipt · Central · Diesel\nMissing receipt · South · Diesel$/);
});

test('matching is case insensitive and matching duplicate receipts count only once', () => {
  assert.match(render(' North\tU91 ', 'north\tu91\tconfirmed\r\nNORTH\tU91\tconfirmed'), /^1 of 1.*\nDuplicate receipt/);
});

test('conflicting receipts are excluded from confirmed regardless of row order', () => {
  for (const [first, second] of [['confirmed', 'pending'], ['pending', 'confirmed']]) {
    const recorded = ['north\tu91\t' + first, 'NORTH\tU91\t' + second, 'north\tDiesel\tconfirmed'].join('\n');
    assert.match(render('North\tU91\nNorth\tDiesel', recorded), /^1 of 2.*\nDuplicate receipt.*\nConflicting receipt statuses.*North · U91$/);
  }
});

test('empty and malformed expected rows produce an actionable warning', () => {
  assert.match(render('', ''), /^Add at least one valid expected row\./);
  assert.match(render('North\tU91\t', ''), /Invalid expected row/);
});

test('unexpected and malformed receipts do not count as a confirmation', () => {
  assert.match(render('North\tU91', 'North\tU91\tconfirmed\t\nSouth\tU91\tconfirmed'), /^0 of 1.*\nInvalid receipt row.*\nUnexpected receipt.*\nMissing receipt/s);
});

test('demo frame has no network, form or parent-document access', () => {
  assert.match(landing, /srcdoc=\{checkerDocument\} sandbox="allow-scripts"/);
  assert.match(demo, /default-src 'none'.*connect-src 'none'.*form-action 'none'/);
  assert.doesNotMatch(demo, /<script[^>]+src=|<form\b|\b(?:fetch|localStorage|sessionStorage|XMLHttpRequest)\s*[.(]/i);
  assert.match(block, /textContent=/);
});

test('offer uses an enquiry rather than checkout and records only static click properties', () => {
  assert.match(landing, /mailto:\$\{site.email\}/);
  assert.match(landing, /No payment upfront/);
  assert.match(landing, /trackSafeEvent\('forecourt_setup_enquiry_clicked', \{ price_aud: 99, rail: 'email' \}\)/);
});
