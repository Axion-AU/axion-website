import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SAMPLE_ADM_SYSTEMS,
  SAMPLE_PRIVACY_POLICY,
  checkPolicyDisclosures,
  evaluateAdmSystem,
  generateDraftDisclosure,
  renderEvidenceMarkdown,
} from '../src/lib/adm-disclosure-check.ts';

function system(overrides = {}) {
  return {
    id: 'pathway-1',
    name: 'Eligibility scorer',
    personalInfoKinds: 'Income band, employment status, identity documents',
    decisionKind: 'Risk tiering and eligibility scoring',
    usesPersonalInfo: 'yes',
    role: 'solely_automated',
    significantEffect: 'yes',
    effectDirection: 'adverse',
    includesRefusal: 'yes',
    ...overrides,
  };
}

function itemFor(report, systemId, clause) {
  return report.items.find((item) => item.systemId === systemId && item.clause === clause);
}

test('APP 1.7 trigger elements are assessed separately, including unknowns', () => {
  const noPi = evaluateAdmSystem(system({ usesPersonalInfo: 'no' }));
  assert.equal(noPi.scopeStatus, 'out_of_scope');
  assert.equal(noPi.inScope, false);

  const unsurePi = evaluateAdmSystem(system({ usesPersonalInfo: 'unsure' }));
  assert.equal(unsurePi.scopeStatus, 'unresolved');
  assert.equal(unsurePi.inScope, false);
  assert.ok(unsurePi.unresolvedQuestions.some((q) => q.includes('personal information')));

  const unsureRole = evaluateAdmSystem(system({ role: 'unsure' }));
  assert.equal(unsureRole.scopeStatus, 'unresolved');

  const unsureEffect = evaluateAdmSystem(system({ significantEffect: 'unsure' }));
  assert.equal(unsureEffect.scopeStatus, 'unresolved');

  const supportOnly = evaluateAdmSystem(system({ role: 'support_only' }));
  assert.equal(supportOnly.scopeStatus, 'out_of_scope');

  const beneficial = evaluateAdmSystem(system({ effectDirection: 'beneficial' }));
  assert.equal(beneficial.scopeStatus, 'in_scope');
});

test('sample pathways classify as in scope, with the support tool out of scope', () => {
  const evaluated = SAMPLE_ADM_SYSTEMS.map(evaluateAdmSystem);
  assert.equal(evaluated.filter((s) => s.scopeStatus === 'in_scope').length, 3);
  assert.equal(evaluated.filter((s) => s.disclosureBucket === 'solely_automated').length, 1);
  assert.equal(evaluated.filter((s) => s.disclosureBucket === 'substantially_assisted').length, 2);
  assert.equal(evaluated.filter((s) => s.scopeStatus === 'out_of_scope').length, 1);
});

test('negated disclosures do not clear gaps and are reported as contradictions', () => {
  const policy = [
    'We do not use automated decision-making.',
    'We do not use computer programs with personal information.',
    'No decisions are made solely by computer programs.',
    'We never refuse applications.',
  ].join(' ');
  const report = checkPolicyDisclosures(policy, [system()]);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').status, 'confirmed_gap');
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').contradiction, true);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(b)').status, 'confirmed_gap');
  assert.ok(report.contradictionCount >= 1);
});

test('keyword stuffing without predication does not count as specific coverage', () => {
  const policy =
    'automated decision-making computer program personal information kinds solely automated solely by substantially and directly related income employment identity risk tiering eligibility scoring decline reject hold';
  const report = checkPolicyDisclosures(policy, [system()]);
  assert.notEqual(itemFor(report, 'pathway-1', 'APP 1.8(a)').status, 'specific_detected');
  assert.notEqual(itemFor(report, 'pathway-1', 'APP 1.8(a)').status, 'covered');
  assert.equal(report.coveredCount, 0);
});

test('irrelevant discussion of automated decisions does not establish pathway coverage', () => {
  const policy =
    'Our research program publishes articles about automated decision-making, computer programs, and personal information rights in Australia. This article uses software tools to assist our authors.';
  const report = checkPolicyDisclosures(policy, [system()]);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').scanResult, 'generic_detected');
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').status, 'potential_gap');
});

test('ordinary language wording can be detected when it matches the pathway', () => {
  const policy = [
    'Our software automatically scores your income details, job situation, and identity documents to assign a risk tier.',
    'Eligibility applicants are declined by the software without a person reviewing the risk file.',
  ].join(' ');
  const report = checkPolicyDisclosures(policy, [system()]);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').scanResult, 'specific_detected');
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(b)').scanResult, 'specific_detected');
});

test('explicit specific wording is detected per pathway, never as a pass without manual verification', () => {
  const policy = [
    'Our automated computer programs use income band, employment status, and identity documents to assign risk tiers.',
    'Eligibility scoring decisions, including declines, are made solely by our software.',
  ].join(' ');
  const report = checkPolicyDisclosures(policy, [system()]);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)').status, 'specific_detected');
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(b)').status, 'specific_detected');
  assert.equal(report.coveredCount, 0);
  assert.equal(report.confirmedGapCount, 0);
});

test('manual verification upgrades, downgrades, and marks uncertainty explicitly', () => {
  const policy = 'We use software to help our team.';
  const systems = [system()];
  const base = checkPolicyDisclosures(policy, systems);
  const targetId = itemFor(base, 'pathway-1', 'APP 1.8(a)').id;

  const verified = checkPolicyDisclosures(policy, systems, { [targetId]: 'verified' });
  assert.equal(itemFor(verified, 'pathway-1', 'APP 1.8(a)').status, 'covered');

  const missing = checkPolicyDisclosures(policy, systems, { [targetId]: 'confirmed_missing' });
  assert.equal(itemFor(missing, 'pathway-1', 'APP 1.8(a)').status, 'confirmed_gap');

  const unsure = checkPolicyDisclosures(policy, systems, { [targetId]: 'unsure' });
  assert.equal(itemFor(unsure, 'pathway-1', 'APP 1.8(a)').status, 'unresolved');
});

test('uncertain scope answers produce unresolved findings, not out-of-scope findings', () => {
  const report = checkPolicyDisclosures('Anything.', [system({ usesPersonalInfo: 'unsure' })]);
  assert.equal(report.unresolvedScopeCount, 1);
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.7').status, 'unresolved');
  assert.equal(itemFor(report, 'pathway-1', 'APP 1.8(a)'), undefined);
});

test('multiple pathways are assessed individually', () => {
  const systems = [
    system({ id: 'credit', name: 'Credit engine', personalInfoKinds: 'Income band, repayment history', decisionKind: 'Credit limit freeze', role: 'solely_automated' }),
    system({ id: 'hiring', name: 'Hiring ranker', personalInfoKinds: 'Resume text, qualifications', decisionKind: 'Candidate shortlist ranking', role: 'substantially_assisted' }),
  ];
  const policy =
    'Our software automatically freezes credit limits using income band and repayment history, including account holds.';
  const report = checkPolicyDisclosures(policy, systems);
  assert.equal(itemFor(report, 'credit', 'APP 1.8(a)').scanResult, 'specific_detected');
  assert.equal(itemFor(report, 'hiring', 'APP 1.8(a)').scanResult, 'not_detected');
  assert.equal(itemFor(report, 'hiring', 'APP 1.8(c)').status, 'potential_gap');
  assert.equal(itemFor(report, 'credit', 'APP 1.8(c)'), undefined);
});

test('sample policy has potential gaps for every in-scope pathway clause', () => {
  const report = checkPolicyDisclosures(SAMPLE_PRIVACY_POLICY, SAMPLE_ADM_SYSTEMS);
  assert.equal(report.inScopeCount, 3);
  assert.ok(report.potentialGapCount >= 3);
  assert.equal(report.coveredCount, 0);
  for (const item of report.items) {
    assert.ok(item.verifyPrompt.length > 0);
    assert.ok(['covered', 'specific_detected', 'potential_gap', 'confirmed_gap', 'unresolved'].includes(item.status));
  }
});

test('draft disclosure wording is generated from inventoried kinds and decision kinds', () => {
  const lines = generateDraftDisclosure([system()]);
  const joined = lines.join(' ');
  assert.match(joined, /Income band, employment status, identity documents/);
  assert.match(joined, /solely by our computer programs/);
  assert.match(joined, /refusal/);
  assert.match(joined, /failure to make a decision/);
});

test('evidence export matches report counts, states mode, and separates demonstration data', () => {
  const report = checkPolicyDisclosures(SAMPLE_PRIVACY_POLICY, SAMPLE_ADM_SYSTEMS);
  const md = renderEvidenceMarkdown(SAMPLE_ADM_SYSTEMS, report, { mode: 'demonstration' });
  assert.match(md, /not legal advice/i);
  assert.match(md, /10 December 2026/);
  assert.match(md, /Demonstration data/);
  assert.match(md, new RegExp(`Potential gaps: ${report.potentialGapCount}`));
  assert.match(md, /Instant Credit-Limit Hold Engine/);
  assert.match(md, /APP 1\.8\(b\)/);
  assert.match(md, /Manual verification: not recorded/);
});

test('layout suppresses analytics and tag loading on the ADM checker page', async () => {
  const { readFile } = await import('node:fs/promises');
  const layout = await readFile(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  const guards = layout.match(/=== '\/adm-check'/g) ?? [];
  assert.ok(guards.length >= 3, 'Umami, Tag Manager, and conversion loaders must all skip /adm-check');
  const page = await readFile(new URL('../src/pages/adm-check.astro', import.meta.url), 'utf8');
  assert.match(page, /id="adm-entity-status"/);
  assert.match(page, /Start a blank assessment/);
  assert.match(page, /data-manual="verified"/);
  assert.match(page, /arrangedHow/);
});

test('rendered ADM page includes WebApplication, Service, BreadcrumbList and FAQPage JSON-LD without duplicate brand title', async (t) => {
  const { access, readFile } = await import('node:fs/promises');
  const htmlPath = new URL('../dist/client/adm-check.html', import.meta.url);
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/adm-check.html not built yet (run npm run build first; CI runs npm run qa, which builds before npm test)');
    return;
  }
  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /"@type":"WebApplication"/);
  assert.match(html, /"@type":"Service"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.doesNotMatch(html, /Axion Ventures \| Axion Ventures/);
});
