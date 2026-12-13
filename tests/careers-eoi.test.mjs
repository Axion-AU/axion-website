import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatCareersEoiEmail,
  isValidProfileUrl,
  validateCareersEoi,
} from '../src/lib/careers-eoi.ts';
import {
  buildJobPostingSchemas,
  getActiveSalariedVacancies,
  getActiveVacancies,
  vacancies,
} from '../src/data/careers.ts';

const validPayload = {
  name: 'Alex Taylor',
  email: 'alex@example.com.au',
  location: 'Melbourne, Australia',
  timezone: 'AEST (UTC+10)',
  expertise: ['backend-apis', 'ai-assurance'],
  otherExpertise: '',
  engagementType: 'contractor',
  profileUrl: 'https://github.com/alextaylor',
  introduction: 'Ten years building Python and TypeScript production APIs and CI verification tools.',
  retentionConsent: true,
  website: '',
};

test('validateCareersEoi accepts valid expression of interest', () => {
  const result = validateCareersEoi(validPayload);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.honeypot, false);
    assert.equal(result.data.name, 'Alex Taylor');
    assert.equal(result.data.email, 'alex@example.com.au');
    assert.deepEqual(result.data.expertise, ['backend-apis', 'ai-assurance']);
    assert.equal(result.data.retentionConsent, true);
  }
});

test('validateCareersEoi rejects missing retention consent and invalid fields', () => {
  const noConsent = validateCareersEoi({ ...validPayload, retentionConsent: false });
  assert.equal(noConsent.ok, false);
  if (!noConsent.ok) {
    assert.ok(noConsent.errors.retentionConsent);
  }

  const badFields = validateCareersEoi({
    ...validPayload,
    name: 'A',
    email: 'not-an-email',
    expertise: [],
    profileUrl: 'ftp://example.com',
    introduction: 'Too short',
  });
  assert.equal(badFields.ok, false);
  if (!badFields.ok) {
    assert.ok(badFields.errors.name);
    assert.ok(badFields.errors.email);
    assert.ok(badFields.errors.expertise);
    assert.ok(badFields.errors.profileUrl);
    assert.ok(badFields.errors.introduction);
  }
});

test('validateCareersEoi detects honeypot submissions cleanly', () => {
  const spam = validateCareersEoi({ ...validPayload, website: 'https://spam.example' });
  assert.equal(spam.ok, true);
  if (spam.ok) {
    assert.equal(spam.honeypot, true);
  }
});

test('isValidProfileUrl allows blank or http(s) URLs only', () => {
  assert.equal(isValidProfileUrl(''), true);
  assert.equal(isValidProfileUrl('https://github.com/Axion-AU'), true);
  assert.equal(isValidProfileUrl('http://example.com'), true);
  assert.equal(isValidProfileUrl('javascript:alert(1)'), false);
});

test('formatCareersEoiEmail records explicit consent and strips header newlines', () => {
  const result = validateCareersEoi({
    ...validPayload,
    name: 'Alex\r\nTaylor',
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    const email = formatCareersEoiEmail(result.data, '2026-12-13T12:00:00.000Z');
    assert.ok(!email.subject.includes('\n'));
    assert.ok(!email.subject.includes('\r'));
    assert.ok(email.text.includes('Retention consent: Confirmed (2026-12-13T12:00:00.000Z)'));
    assert.ok(email.text.includes('Preferred engagement type: Independent contracting'));
  }
});

test('vacancies starts empty and JobPosting schema is omitted when no paid vacancies are open', () => {
  assert.equal(vacancies.length, 0);
  assert.equal(getActiveVacancies().length, 0);
  assert.equal(getActiveSalariedVacancies().length, 0);
  assert.deepEqual(buildJobPostingSchemas(), []);
});

test('buildJobPostingSchemas emits schema only for open paid vacancies, never unpaid community roles', () => {
  const sample = [
    {
      id: 'paid-eng',
      title: 'Senior Software Engineer',
      engagementType: 'full-time',
      engagementLabel: 'Full-time employment',
      status: 'open',
      isSalariedEmployment: true,
      remuneration: {
        status: 'paid',
        summary: 'A$150,000 plus super',
        currency: 'AUD',
        minSalary: 150000,
        maxSalary: 170000,
        unitText: 'YEAR',
      },
      location: {
        summary: 'Melbourne hybrid',
        arrangement: 'hybrid-melbourne',
        country: 'AU',
        locality: 'Melbourne',
        region: 'VIC',
      },
      expectations: ['Build production systems'],
      applicationProcess: 'Apply via Careers page',
      applicationHref: '/careers#expressions-of-interest',
      description: 'Build reliable software systems in Melbourne.',
      datePosted: '2026-12-13',
    },
    {
      id: 'unpaid-oss',
      title: 'Open-Source Contributor',
      engagementType: 'open-source-community',
      engagementLabel: 'Open-source community',
      status: 'open',
      isSalariedEmployment: false,
      remuneration: {
        status: 'voluntary-unpaid',
        summary: 'Voluntary unpaid participation',
      },
      location: {
        summary: 'Global async',
        arrangement: 'global-async',
      },
      expectations: ['Self-directed PRs'],
      applicationProcess: 'Visit Contributors page',
      applicationHref: '/contributors',
      description: 'Voluntary participation.',
    },
  ];

  const schemas = buildJobPostingSchemas(sample, 'https://axionventures.com.au');
  assert.equal(schemas.length, 1);
  assert.equal(schemas[0]['@type'], 'JobPosting');
  assert.equal(schemas[0].title, 'Senior Software Engineer');
  assert.equal(schemas[0].employmentType, 'FULL_TIME');
});
