import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isValidEmail,
  normalizeInterests,
  signToken,
  verifyToken,
} from '../src/lib/newsletter.ts';

const KEY = 'test-key-not-a-real-secret';

test('email validation', () => {
  assert.equal(isValidEmail('person@example.com.au'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('a@b'), false);
});

test('interests default to all and drop unknown values', () => {
  assert.deepEqual(normalizeInterests([]), ['research', 'assurance', 'products']);
  assert.deepEqual(normalizeInterests(['research', 'nonsense', 'research']), ['research']);
});

test('confirmation token round-trips', async () => {
  const token = {
    purpose: 'confirm',
    email: 'person@example.com.au',
    interests: ['research'],
    source: 'footer',
    expiresAt: Date.now() + 60_000,
  };
  const signed = await signToken(token, KEY);
  assert.deepEqual(await verifyToken(signed, 'confirm', KEY), token);
});

test('tampered, expired and wrong-purpose tokens are rejected', async () => {
  const base = {
    purpose: 'confirm',
    email: 'person@example.com.au',
    interests: ['research'],
    source: 'footer',
    expiresAt: Date.now() + 60_000,
  };
  const signed = await signToken(base, KEY);
  assert.equal(await verifyToken(`${signed}x`, 'confirm', KEY), null);
  assert.equal(await verifyToken(signed, 'unsubscribe', KEY), null);
  assert.equal(await verifyToken(signed, 'confirm', 'another-key'), null);
  const expired = await signToken({ ...base, expiresAt: Date.now() - 1 }, KEY);
  assert.equal(await verifyToken(expired, 'confirm', KEY), null);
});
