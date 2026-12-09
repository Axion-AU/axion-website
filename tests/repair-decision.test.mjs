import assert from 'node:assert/strict';
import test from 'node:test';
import { recommendRepairPath } from '../src/lib/repair-decision.ts';

const base = {
  users: 'personal',
  journey: 'one-gap',
  scope: 'unknown',
  release: 'safe',
  requirements: 'unknown',
  constraint: 'no',
};

test('repair recommendation requires a working journey, isolated scope and safe release', () => {
  assert.equal(
    recommendRepairPath({ ...base, journey: 'works', scope: 'isolated' }),
    'repair',
  );
  assert.equal(recommendRepairPath({ ...base, journey: 'works', scope: 'wide' }), 'assess');
  assert.equal(recommendRepairPath({ ...base, journey: 'works', scope: 'isolated', release: 'partial' }), 'assess');
});

test('stabilisation takes priority for relied-on apps without a safe release path', () => {
  assert.equal(recommendRepairPath({ ...base, users: 'pilot', release: 'partial' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...base, users: 'customers', release: 'unsafe' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...base, journey: 'blocked', release: 'unsafe' }), 'stabilise');
});

test('staged replacement needs a clear requirement and a known boundary', () => {
  assert.equal(
    recommendRepairPath({ ...base, scope: 'wide', requirements: 'clear', constraint: 'yes' }),
    'replace',
  );
  assert.equal(
    recommendRepairPath({ ...base, scope: 'unknown', requirements: 'clear', constraint: 'yes' }),
    'assess',
  );
  assert.equal(
    recommendRepairPath({ ...base, scope: 'wide', requirements: 'changing', constraint: 'yes' }),
    'assess',
  );
});

test('unclear or mixed evidence leads to assessment, not a rewrite decision', () => {
  assert.equal(recommendRepairPath(base), 'assess');
  assert.equal(
    recommendRepairPath({ ...base, users: 'customers', release: 'safe', constraint: 'yes', requirements: 'clear', scope: 'wide' }),
    'replace',
  );
});
