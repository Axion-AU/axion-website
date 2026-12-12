import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SAMPLE_ADM_SYSTEMS,
  SAMPLE_PRIVACY_POLICY,
  checkPolicyDisclosures,
  evaluateAdmSystem,
  renderEvidenceMarkdown,
} from '../src/lib/adm-disclosure-check.ts';

test('APP 1.7 excludes systems without personal information, decision role, or significant effect', () => {
  const noPi = evaluateAdmSystem({
    id: '1',
    name: 'Telemetry summariser',
    personalInfoKinds: 'None',
    decisionKind: 'Digest',
    usesPersonalInfo: false,
    role: 'solely_automated',
    significantEffect: true,
    includesRefusal: false,
  });
  assert.equal(noPi.inScope, false);
  assert.equal(noPi.disclosureBucket, 'out_of_scope');

  const noSignificantEffect = evaluateAdmSystem({
    id: '2',
    name: 'UI theme recommender',
    personalInfoKinds: 'User preference',
    decisionKind: 'Dark/light default',
    usesPersonalInfo: true,
    role: 'solely_automated',
    significantEffect: false,
    includesRefusal: false,
  });
  assert.equal(noSignificantEffect.inScope, false);

  const supportOnly = evaluateAdmSystem({
    id: '3',
    name: 'Spellchecker',
    personalInfoKinds: 'Draft text',
    decisionKind: 'None',
    usesPersonalInfo: true,
    role: 'support_only',
    significantEffect: true,
    includesRefusal: false,
  });
  assert.equal(supportOnly.inScope, false);
});

test('APP 1.7 and APP 1.9 classify solely automated vs substantially assisted systems and refusal risk', () => {
  const evaluated = SAMPLE_ADM_SYSTEMS.map(evaluateAdmSystem);
  const inScope = evaluated.filter((s) => s.inScope);
  assert.equal(inScope.length, 3);
  assert.equal(inScope.filter((s) => s.disclosureBucket === 'solely_automated').length, 1);
  assert.equal(inScope.filter((s) => s.disclosureBucket === 'substantially_assisted').length, 2);
  assert.equal(inScope.filter((s) => s.app19RefusalNote).length, 3);
});

test('fictional pre-Dec-2026 sample privacy policy triggers all three mandatory APP 1.8 disclosure gaps', () => {
  const report = checkPolicyDisclosures(SAMPLE_PRIVACY_POLICY, SAMPLE_ADM_SYSTEMS);
  assert.equal(report.inScopeCount, 3);
  assert.equal(report.gapCount, 3);
  const byId = Object.fromEntries(report.items.map((item) => [item.id, item.status]));
  assert.equal(byId.app_1_8_a, 'gap');
  assert.equal(byId.app_1_8_b, 'gap');
  assert.equal(byId.app_1_8_c, 'gap');
  assert.equal(byId.app_1_9, 'review');
});

test('explicit APP 1.8 and APP 1.9 disclosure wording clears gaps deterministically', () => {
  const compliantPolicy = [
    'Automated decision-making (APP 1.7–1.9):',
    'We use automated decision-making computer programs that process kinds of personal information including income band, repayment history, identity documents, and resume history.',
    'Decisions made solely by computer programs include automatic credit-limit holds and account freezes, including refusing to grant limit increases.',
    'Decisions for which a computer program does something substantially and directly related to making the decision include pre-underwriting risk scoring and candidate shortlist ranking.',
  ].join(' ');

  const report = checkPolicyDisclosures(compliantPolicy, SAMPLE_ADM_SYSTEMS);
  assert.equal(report.gapCount, 0);
  for (const item of report.items) {
    assert.equal(item.status, 'present');
  }
});

test('markdown evidence export includes statutory non-legal-advice disclaimer and inventoried systems', () => {
  const report = checkPolicyDisclosures(SAMPLE_PRIVACY_POLICY, SAMPLE_ADM_SYSTEMS);
  const md = renderEvidenceMarkdown(SAMPLE_ADM_SYSTEMS, report);
  assert.match(md, /not legal advice/i);
  assert.match(md, /10 December 2026/);
  assert.match(md, /Instant Credit-Limit Hold Engine/);
  assert.match(md, /APP 1\.8\(b\)/);
});

test('rendered ADM page includes WebApplication, Service, BreadcrumbList and FAQPage JSON-LD without duplicate brand title', async (t) => {
  const { access, readFile } = await import('node:fs/promises');
  const htmlPath = new URL('../dist/client/adm-check.html', import.meta.url);
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/adm-check.html not built yet (CI runs npm test before npm run build)');
    return;
  }
  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /"@type":"WebApplication"/);
  assert.match(html, /"@type":"Service"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.doesNotMatch(html, /Axion Ventures \| Axion Ventures/);
});
