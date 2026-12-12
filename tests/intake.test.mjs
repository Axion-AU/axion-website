import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyAcquisition } from '../src/lib/attribution.ts';
import { syncIntakeToAttio } from '../src/lib/attio.ts';
import { handleIntakeRequest } from '../src/lib/intake/handler.ts';
import {
  NEED_OPTIONS,
  buildInternalBrief,
  getChallengesForNeed,
  shouldShowProjectUrl,
  shouldSuggestFreeSlopCheck,
  topicToNeed,
  validateIntakePayload,
} from '../src/lib/intake/schema.ts';

test('deterministic branching covers all 7 needs and adaptive URL/SlopCheck rules', () => {
  assert.equal(NEED_OPTIONS.length, 7);
  assert.equal(topicToNeed('fde'), 'fractional-support');
  assert.equal(topicToNeed('ai-remediation'), 'ai-remediation');
  assert.equal(topicToNeed('prototype-rescue'), 'ai-remediation');
  assert.equal(topicToNeed('second-opinion'), 'assessment');
  assert.equal(topicToNeed('assure'), 'assessment');
  assert.equal(topicToNeed('tender-check'), 'assessment');
  assert.equal(topicToNeed('unknown-topic'), 'unsure');

  assert.equal(shouldShowProjectUrl({ need: 'new-product', maturity: 'idea' }), false);
  assert.equal(shouldShowProjectUrl({ need: 'ai-remediation', maturity: 'ai-built' }), true);
  assert.equal(shouldSuggestFreeSlopCheck({ need: 'ai-remediation', maturity: 'ai-built' }), true);
  assert.equal(shouldSuggestFreeSlopCheck({ need: 'new-product', maturity: 'idea' }), false);
  assert.ok(getChallengesForNeed('ai-remediation').some((c) => c.value === 'security-auth'));
});

test('validateIntakePayload never rejects low budget or exploring funding', () => {
  const result = validateIntakePayload({
    need: 'ai-remediation',
    desiredOutcome: 'Make login and payments safe before inviting paying users.',
    maturity: 'ai-built',
    challenges: ['security-auth'],
    projectUrl: 'example.com/app',
    budgetBand: 'under-2k',
    fundingStatus: 'exploring',
    urgency: 'this-week',
    contact: {
      name: 'Alex Founder',
      email: 'alex@example.com',
      organisation: '',
    },
    attribution: { channel: 'organic', referrerHost: 'google.com' },
    testMode: true,
  });

  assert.equal(result.ok, true);
  if (result.ok && result.data) {
    assert.equal(result.data.projectUrl, 'https://example.com/app');
    assert.equal(result.data.budgetBand, 'under-2k');
    assert.equal(result.data.fundingStatus, 'exploring');
    const brief = buildInternalBrief(result.data, 'AX-TEST-1');
    assert.ok(brief.subjectLine.startsWith('[TEST] '));
    assert.ok(brief.summaryText.includes('channel=organic'));
  }
});

test('validateIntakePayload rejects missing required contact or outcome', () => {
  const bad = validateIntakePayload({
    need: 'rescue',
    desiredOutcome: 'too short',
    contact: { name: 'A', email: 'not-an-email' },
  });
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.ok(bad.errors.desiredOutcome);
    assert.ok(bad.errors.name);
    assert.ok(bad.errors.email);
  }
});

test('classifyAcquisition distinguishes organic, direct, referral, campaign and unknown', () => {
  assert.equal(
    classifyAcquisition({ referrer: 'https://www.google.com.au/search?q=test', hostname: 'axionventures.com.au' }).channel,
    'organic',
  );
  assert.equal(
    classifyAcquisition({ referrer: 'https://chatgpt.com/', hostname: 'axionventures.com.au' }).channel,
    'organic',
  );
  assert.equal(
    classifyAcquisition({ referrer: 'https://news.ycombinator.com/', hostname: 'axionventures.com.au' }).channel,
    'referral',
  );
  assert.equal(
    classifyAcquisition({ referrer: '', hostname: 'axionventures.com.au' }).channel,
    'direct',
  );
  assert.equal(
    classifyAcquisition({ search: '?utm_source=github&utm_medium=readme', referrer: '' }).channel,
    'campaign',
  );
});

test('syncIntakeToAttio handles missing key, full upsert + note + deal, and graceful failure', async () => {
  const valid = validateIntakePayload({
    need: 'fractional-support',
    desiredOutcome: 'Need senior engineering continuity for our production platform.',
    maturity: 'live-production',
    budgetBand: '10k-30k',
    fundingStatus: 'revenue',
    urgency: 'this-month',
    contact: { name: 'Jamie Lee', email: 'jamie@acme.example', organisation: 'Acme Pty Ltd' },
    testMode: true,
  });
  assert.equal(valid.ok, true);
  if (!valid.ok || !valid.data) return;
  const brief = buildInternalBrief(valid.data, 'AX-ATTIO-1');

  const unconfigured = await syncIntakeToAttio(valid.data, brief, undefined);
  assert.equal(unconfigured.configured, false);
  assert.equal(unconfigured.synced, false);

  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url: String(url), method: init?.method, body: JSON.parse(String(init?.body || '{}')) });
    if (String(url).includes('/objects/people/')) {
      return new Response(JSON.stringify({ data: { id: { record_id: 'person_123' } } }), { status: 200 });
    }
    if (String(url).includes('/objects/companies/')) {
      return new Response(JSON.stringify({ data: { id: { record_id: 'comp_456' } } }), { status: 200 });
    }
    if (String(url).includes('/notes')) {
      return new Response(JSON.stringify({ data: { id: { note_id: 'note_789' } } }), { status: 200 });
    }
    if (String(url).includes('/objects/deals/')) {
      return new Response(JSON.stringify({ error: 'deal schema mismatch' }), { status: 400 });
    }
    return new Response('{}', { status: 500 });
  };

  const synced = await syncIntakeToAttio(valid.data, brief, 'attio-test-token', mockFetch);
  assert.equal(synced.synced, true);
  assert.equal(synced.personId, 'person_123');
  assert.equal(synced.companyId, 'comp_456');
  assert.equal(synced.noteId, 'note_789');
  assert.equal(synced.dealId, undefined);
  assert.equal(calls.length, 4);
  assert.ok(calls[2].body.data.title.startsWith('[TEST] '));
});

test('handleIntakeRequest never leaks internal brief/CRM data and survives Attio outages', async () => {
  const payload = JSON.stringify({
    need: 'assessment',
    desiredOutcome: 'Independent architecture check before paying contractor milestone.',
    maturity: 'prototype',
    budgetBand: '2k-10k',
    fundingStatus: 'bootstrapped',
    urgency: 'this-week',
    contact: { name: 'Sam Taylor', email: 'sam@test.example', organisation: 'Test Org' },
    testMode: true,
  });

  let sentEmail = null;
  const mockFetch = async (url, init) => {
    if (String(url).startsWith('https://api.attio.com/')) {
      return new Response('Attio unavailable', { status: 503 });
    }
    if (String(url) === 'https://api.resend.com/emails') {
      sentEmail = JSON.parse(String(init?.body || '{}'));
      return new Response(JSON.stringify({ id: 'email_ok' }), { status: 200 });
    }
    return new Response('', { status: 500 });
  };

  const res = await handleIntakeRequest(
    payload,
    {
      RESEND_API_KEY: 're_test',
      FORM_SUBMISSION_EMAIL: 'ops@example.com',
      FORM_FROM_EMAIL: 'contact@mail.axionventures.com.au',
      ATTIO_API_KEY: 'attio_test',
      BOOKING_URL: 'https://cal.example/axion',
    },
    '203.0.113.10',
    mockFetch,
  );

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.nextSteps.bookingUrl, 'https://cal.example/axion');
  assert.equal('recommendedTrack' in body, false);
  assert.equal('prioritySignals' in body, false);
  assert.equal('personId' in body, false);
  assert.ok(sentEmail.subject.startsWith('[TEST] '));
  assert.ok(sentEmail.text.includes('degraded (Attio person upsert returned HTTP 503.)'));

  // Honeypot silent accept without calling Resend
  let honeypotMailCalled = false;
  const hpRes = await handleIntakeRequest(
    JSON.stringify({ website: 'http://spam.example', contact: { name: 'Bot', email: 'bot@spam.example' } }),
    { RESEND_API_KEY: 're_test', FORM_SUBMISSION_EMAIL: 'ops@example.com' },
    '203.0.113.11',
    async () => {
      honeypotMailCalled = true;
      return new Response('{}', { status: 200 });
    },
  );
  assert.equal(hpRes.status, 200);
  assert.equal(honeypotMailCalled, false);
});
