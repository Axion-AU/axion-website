import assert from 'node:assert/strict';
import test from 'node:test';
import { getTopicLabel, normalizeTopic, opensDirectEnquiry } from '../src/data/contact.ts';

function entry(url) {
  const { searchParams } = new URL(url, 'https://axionventures.com.au');
  const topic = searchParams.get('topic');
  return [opensDirectEnquiry(topic, searchParams.get('mode')), normalizeTopic(topic)];
}

test('named assessments open the short form with the exact offer selected', () => {
  for (const topic of ['assure', 'second-opinion', 'tender-check']) {
    assert.deepEqual(entry(`/contact?topic=${topic}`), [true, topic]);
  }
});

test('existing direct routes stay short and project leads remain guided', () => {
  for (const topic of ['policy', 'slopcheck']) {
    assert.deepEqual(entry(`/contact?topic=${topic}`), [true, topic]);
  }
  for (const topic of ['fde', 'client', 'discovery', 'prototype-rescue']) {
    assert.deepEqual(entry(`/contact?topic=${topic}`), [false, topic]);
  }
  assert.deepEqual(entry('/contact?topic=client&mode=direct'), [true, 'client']);
  assert.deepEqual(entry('/contact?topic=invalid'), [false, 'general']);
  assert.deepEqual(entry('/contact'), [false, 'general']);
});

test('QuarantineCheck support opens a direct enquiry with a distinct topic', () => {
  assert.deepEqual(entry('/contact?topic=quarantinecheck'), [true, 'quarantinecheck']);
  assert.equal(getTopicLabel('quarantinecheck'), 'QuarantineCheck support');
});
