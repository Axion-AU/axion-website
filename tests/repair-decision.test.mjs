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

test('repair is recommended for a working app with a bounded defect and safe release path', () => {
  assert.equal(recommendRepairPath({ ...base, journey: 'works', scope: 'isolated' }), 'repair');
  assert.equal(recommendRepairPath({ ...base, journey: 'blocked', scope: 'isolated' }), 'assess');
  assert.equal(recommendRepairPath({ ...base, journey: 'works', scope: 'isolated', release: 'partial' }), 'assess');
});

test('refactor is recommended when working behaviour is clear but structural friction spans the app', () => {
  assert.equal(recommendRepairPath({ ...base, journey: 'works', scope: 'wide', requirements: 'clear' }), 'refactor');
  assert.equal(recommendRepairPath({ ...base, journey: 'blocked', scope: 'wide', requirements: 'clear' }), 'assess');
});

test('stabilisation takes priority when relied-on apps lack a safe release path', () => {
  assert.equal(recommendRepairPath({ ...base, users: 'pilot', release: 'partial' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...base, users: 'customers', release: 'unsafe' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...base, journey: 'blocked', release: 'unsafe' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...base, users: 'personal', journey: 'works', release: 'unsafe' }), 'assess');
});

test('a rebuild is a genuine option when clear requirements, broad constraints and failing journeys align', () => {
  const rebuild = { ...base, users: 'customers', journey: 'blocked', scope: 'wide', requirements: 'clear', constraint: 'yes' };
  assert.equal(recommendRepairPath(rebuild), 'rebuild');
  assert.equal(recommendRepairPath({ ...rebuild, release: 'unsafe' }), 'stabilise');
  assert.equal(recommendRepairPath({ ...rebuild, requirements: 'changing' }), 'assess');
  assert.equal(recommendRepairPath({ ...rebuild, scope: 'isolated' }), 'assess');
});

test('unclear evidence leads to independent assessment', () => {
  assert.equal(recommendRepairPath(base), 'assess');
  assert.equal(recommendRepairPath({ ...base, scope: 'wide', requirements: 'clear', constraint: 'yes' }), 'assess');
  assert.equal(recommendRepairPath({ ...base, scope: 'unknown', requirements: 'clear', constraint: 'yes' }), 'assess');
});
