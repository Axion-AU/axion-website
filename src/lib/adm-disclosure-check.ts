export type AutomationRole = 'solely_automated' | 'substantially_assisted' | 'support_only';

export interface AdmSystemInput {
  id: string;
  name: string;
  personalInfoKinds: string;
  decisionKind: string;
  usesPersonalInfo: boolean;
  role: AutomationRole;
  significantEffect: boolean;
  includesRefusal: boolean;
}

export type DisclosureBucket = 'solely_automated' | 'substantially_assisted' | 'out_of_scope';

export interface EvaluatedAdmSystem extends AdmSystemInput {
  inScope: boolean;
  disclosureBucket: DisclosureBucket;
  reasons: string[];
  app19RefusalNote: boolean;
}

export type PolicyCheckStatus = 'present' | 'gap' | 'review' | 'not_triggered';

export interface PolicyCheckItem {
  id: 'app_1_8_a' | 'app_1_8_b' | 'app_1_8_c' | 'app_1_9';
  clause: string;
  title: string;
  status: PolicyCheckStatus;
  summary: string;
  matchedTerms: string[];
}

export interface PolicyCheckReport {
  inScopeCount: number;
  solelyAutomatedCount: number;
  substantiallyAssistedCount: number;
  refusalRiskCount: number;
  gapCount: number;
  items: PolicyCheckItem[];
}

export const wordingStatus: Record<PolicyCheckStatus, string> = {
  gap: 'Possible gap',
  present: 'Wording detected',
  review: 'Review wording',
  not_triggered: 'Not triggered by these inputs',
};

export const SAMPLE_ADM_SYSTEMS: AdmSystemInput[] = [
  {
    id: 'credit-hold-engine',
    name: 'Instant Credit-Limit Hold Engine',
    personalInfoKinds: 'Income band, repayment history, account tenure, device risk signals',
    decisionKind: 'Automatic credit-limit freeze or temporary account restriction',
    usesPersonalInfo: true,
    role: 'solely_automated',
    significantEffect: true,
    includesRefusal: true,
  },
  {
    id: 'eligibility-scorer',
    name: 'AI Application Eligibility Scorer',
    personalInfoKinds: 'Identity verification data, employment status, bank-feed summary',
    decisionKind: 'Risk tiering and pre-decline scoring reviewed by an underwriter',
    usesPersonalInfo: true,
    role: 'substantially_assisted',
    significantEffect: true,
    includesRefusal: true,
  },
  {
    id: 'resume-shortlister',
    name: 'LLM Candidate Shortlister',
    personalInfoKinds: 'Resume text, employment dates, qualifications, suburb',
    decisionKind: 'Candidate ranking and initial interview shortlist filtering',
    usesPersonalInfo: true,
    role: 'substantially_assisted',
    significantEffect: true,
    includesRefusal: true,
  },
  {
    id: 'error-log-summariser',
    name: 'Internal Error-Log Summariser',
    personalInfoKinds: 'None (redacted stack traces and HTTP status codes only)',
    decisionKind: 'Daily engineering triage digest',
    usesPersonalInfo: false,
    role: 'support_only',
    significantEffect: false,
    includesRefusal: false,
  },
];

export const SAMPLE_PRIVACY_POLICY = [
  'Harbourline Lending Pty Ltd (Sample) - Privacy Policy',
  '',
  'We collect personal information including your name, contact details, identity documents, and financial details to provide our services and meet regulatory obligations.',
  '',
  'We may use third-party analytics and software tools to improve our website, monitor system performance, and assist our team in operating our products.',
  '',
  'You may request access to or correction of your personal information by contacting our Privacy Officer.',
].join('\n');

export function evaluateAdmSystem(system: AdmSystemInput): EvaluatedAdmSystem {
  const reasons: string[] = [];

  if (!system.usesPersonalInfo) {
    reasons.push('No personal information used in operating the program (APP 1.7 requires personal information).');
  }

  if (system.role === 'support_only') {
    reasons.push('Program does not make, or do something substantially and directly related to making, a decision.');
  }

  if (!system.significantEffect) {
    reasons.push('Decision is not reasonably expected to significantly affect an individual’s rights or interests.');
  }

  const inScope =
    system.usesPersonalInfo &&
    system.significantEffect &&
    (system.role === 'solely_automated' || system.role === 'substantially_assisted');

  const disclosureBucket: DisclosureBucket = !inScope
    ? 'out_of_scope'
    : system.role === 'solely_automated'
      ? 'solely_automated'
      : 'substantially_assisted';

  if (inScope && disclosureBucket === 'solely_automated') {
    reasons.push('Triggers APP 1.7: requires APP 1.8(a) personal information kinds and APP 1.8(b) solely automated decision kinds.');
  } else if (inScope && disclosureBucket === 'substantially_assisted') {
    reasons.push('Triggers APP 1.7: requires APP 1.8(a) personal information kinds and APP 1.8(c) substantially & directly assisted decision kinds.');
  }

  const app19RefusalNote = inScope && system.includesRefusal;
  if (app19RefusalNote) {
    reasons.push('APP 1.9 applies: making a decision includes refusing or failing to make a decision (declines, holds, or silent drop-offs).');
  }

  return {
    ...system,
    inScope,
    disclosureBucket,
    reasons,
    app19RefusalNote,
  };
}

function collectMatches(text: string, patterns: Array<{ label: string; regex: RegExp }>): string[] {
  const matches: string[] = [];
  for (const { label, regex } of patterns) {
    if (regex.test(text)) {
      matches.push(label);
    }
  }
  return matches;
}

const ADM_CONTEXT_PATTERNS = [
  { label: 'automated decision-making', regex: /\bautomated\s+decision(?:s|-making|\s+making)?\b/i },
  { label: 'computer program(s)', regex: /\bcomputer\s+program(?:s)?\b/i },
  { label: 'algorithmic / AI decision', regex: /\b(?:algorithmic|artificial\s+intelligence|machine\s+learning|automated\s+(?:system|tool|scoring|assessment|processing))\b/i },
];

const PI_KINDS_PATTERNS = [
  { label: 'kinds/types of personal information', regex: /\b(?:kinds|types|categories)\s+of\s+personal\s+information\b/i },
  { label: 'personal information used in automated systems', regex: /\bpersonal\s+information\b[\s\S]{0,160}\b(?:computer\s+program|automated|algorithm|ai\b|scoring|decision)/i },
  { label: 'automated systems using personal information', regex: /\b(?:computer\s+program|automated|algorithm|ai\b|scoring|decision)[\s\S]{0,160}\bpersonal\s+information\b/i },
];

const SOLELY_AUTOMATED_PATTERNS = [
  { label: 'made solely by computer/automated program', regex: /\b(?:made|taken|determined)\s+solely\s+by\b/i },
  { label: 'solely automated decisions', regex: /\bsolely\s+(?:automated|by\s+(?:a\s+)?(?:computer\s+program|software|algorithm|machine))\b/i },
  { label: 'without human intervention', regex: /\bwithout\s+(?:meaningful\s+)?human\s+(?:review|intervention|involvement)\b/i },
];

const SUBSTANTIALLY_ASSISTED_PATTERNS = [
  { label: 'substantially and directly related', regex: /\bsubstantially\s+and\s+directly\s+related\b/i },
  { label: 'substantially assists / automated assistance', regex: /\b(?:substantially\s+assists?|materially\s+assists?|automated\s+(?:scoring|triage|shortlisting|assessment|recommendation)s?\s+(?:used|reviewed)\s+by\s+(?:our\s+)?(?:staff|team|humans?))\b/i },
  { label: 'human-reviewed automated scoring/screening', regex: /\b(?:computer\s+program|automated\s+(?:system|tool|program)|ai\b)[\s\S]{0,120}\b(?:assist(?:s|ing)?|support(?:s|ing)?|recommend(?:s|ing)?|shortlist(?:s|ing)?|scor(?:e|es|ing))\b[\s\S]{0,120}\bdecision/i },
];

const REFUSAL_PATTERNS = [
  { label: 'refusing or failing to make a decision', regex: /\brefus(?:e|al|ing)\s+(?:or\s+fail(?:ure|ing)\s+)?to\s+(?:make|grant|approve|provide)\b/i },
  { label: 'declines / rejections / holds / blocks', regex: /\b(?:declin(?:e|ed|ing)|reject(?:ion|ing)?|account\s+(?:hold|freeze|restriction|suspension)|automatic\s+block|ineligib(?:le|ility))\b/i },
];

export function checkPolicyDisclosures(
  policyText: string,
  systems: AdmSystemInput[],
): PolicyCheckReport {
  const evaluated = systems.map(evaluateAdmSystem);
  const inScopeSystems = evaluated.filter((s) => s.inScope);
  const solelySystems = inScopeSystems.filter((s) => s.disclosureBucket === 'solely_automated');
  const assistedSystems = inScopeSystems.filter((s) => s.disclosureBucket === 'substantially_assisted');
  const refusalSystems = inScopeSystems.filter((s) => s.app19RefusalNote);

  const text = policyText.trim();
  const admContext = collectMatches(text, ADM_CONTEXT_PATTERNS);
  const piMatches = collectMatches(text, PI_KINDS_PATTERNS);
  const solelyMatches = collectMatches(text, SOLELY_AUTOMATED_PATTERNS);
  const assistedMatches = collectMatches(text, SUBSTANTIALLY_ASSISTED_PATTERNS);
  const refusalMatches = collectMatches(text, REFUSAL_PATTERNS);

  const items: PolicyCheckItem[] = [];

  // APP 1.8(a)
  if (inScopeSystems.length === 0) {
    items.push({
      id: 'app_1_8_a',
      clause: 'APP 1.8(a)',
      title: 'Kinds of personal information used in automated computer programs',
      status: 'not_triggered',
      summary: 'No inventoried systems currently trigger APP 1.7.',
      matchedTerms: [],
    });
  } else if (admContext.length > 0 && piMatches.length > 0) {
    items.push({
      id: 'app_1_8_a',
      clause: 'APP 1.8(a)',
      title: 'Kinds of personal information used in automated computer programs',
      status: 'present',
      summary: `Policy links personal information kinds to automated systems. Verify all ${inScopeSystems.length} in-scope system inputs are named specifically.`,
      matchedTerms: [...admContext, ...piMatches],
    });
  } else {
    items.push({
      id: 'app_1_8_a',
      clause: 'APP 1.8(a)',
      title: 'Kinds of personal information used in automated computer programs',
      status: 'gap',
      summary: `The scan did not detect wording on the kinds of personal information used in operating your ${inScopeSystems.length} in-scope computer program(s).`,
      matchedTerms: admContext,
    });
  }

  // APP 1.8(b)
  if (solelySystems.length === 0) {
    items.push({
      id: 'app_1_8_b',
      clause: 'APP 1.8(b)',
      title: 'Kinds of decisions made solely by computer programs',
      status: 'not_triggered',
      summary: 'No inventoried systems are marked as making solely automated decisions.',
      matchedTerms: [],
    });
  } else if (solelyMatches.length > 0) {
    items.push({
      id: 'app_1_8_b',
      clause: 'APP 1.8(b)',
      title: 'Kinds of decisions made solely by computer programs',
      status: 'present',
      summary: `Solely automated decision wording detected. Confirm it covers: ${solelySystems.map((s) => s.name).join(', ')}.`,
      matchedTerms: solelyMatches,
    });
  } else {
    items.push({
      id: 'app_1_8_b',
      clause: 'APP 1.8(b)',
      title: 'Kinds of decisions made solely by computer programs',
      status: 'gap',
      summary: `Required for ${solelySystems.length} solely automated system(s) (${solelySystems.map((s) => s.name).join(', ')}), but no solely automated decision disclosure was detected.`,
      matchedTerms: [],
    });
  }

  // APP 1.8(c)
  if (assistedSystems.length === 0) {
    items.push({
      id: 'app_1_8_c',
      clause: 'APP 1.8(c)',
      title: 'Kinds of decisions substantially and directly assisted by computer programs',
      status: 'not_triggered',
      summary: 'No inventoried systems are marked as doing something substantially and directly related to making a decision.',
      matchedTerms: [],
    });
  } else if (assistedMatches.length > 0) {
    items.push({
      id: 'app_1_8_c',
      clause: 'APP 1.8(c)',
      title: 'Kinds of decisions substantially and directly assisted by computer programs',
      status: 'present',
      summary: `Substantially assisted decision wording detected. Confirm it covers: ${assistedSystems.map((s) => s.name).join(', ')}.`,
      matchedTerms: assistedMatches,
    });
  } else {
    items.push({
      id: 'app_1_8_c',
      clause: 'APP 1.8(c)',
      title: 'Kinds of decisions substantially and directly assisted by computer programs',
      status: 'gap',
      summary: `Required for ${assistedSystems.length} substantially assisted system(s) (${assistedSystems.map((s) => s.name).join(', ')}), but no APP 1.8(c) disclosure wording was detected.`,
      matchedTerms: [],
    });
  }

  // APP 1.9 advisory check
  if (refusalSystems.length === 0) {
    items.push({
      id: 'app_1_9',
      clause: 'APP 1.9',
      title: 'Refusals, declines, holds and failures to decide',
      status: 'not_triggered',
      summary: 'No in-scope systems are flagged as issuing automated refusals, holds or filter drop-offs.',
      matchedTerms: [],
    });
  } else if (refusalMatches.length > 0) {
    items.push({
      id: 'app_1_9',
      clause: 'APP 1.9',
      title: 'Refusals, declines, holds and failures to decide',
      status: 'present',
      summary: 'Policy mentions refusals, declines, or holds. Verify all automated rejection/filtering flows are disclosed.',
      matchedTerms: refusalMatches,
    });
  } else {
    items.push({
      id: 'app_1_9',
      clause: 'APP 1.9',
      title: 'Refusals, declines, holds and failures to decide',
      status: 'review',
      summary: `${refusalSystems.length} in-scope system(s) can refuse, hold, or filter out individuals. Under APP 1.9, making a decision includes refusing or failing to make a decision, so ensure your disclosure explicitly covers negative or filtered outcomes.`,
      matchedTerms: [],
    });
  }

  const gapCount = items.filter((i) => i.status === 'gap').length;

  return {
    inScopeCount: inScopeSystems.length,
    solelyAutomatedCount: solelySystems.length,
    substantiallyAssistedCount: assistedSystems.length,
    refusalRiskCount: refusalSystems.length,
    gapCount,
    items,
  };
}

export function renderEvidenceMarkdown(
  systems: AdmSystemInput[],
  report: PolicyCheckReport,
): string {
  const evaluated = systems.map(evaluateAdmSystem);
  const lines: string[] = [
    '# Technical ADM Systems Inventory & APP 1.8 Wording Review',
    '',
    '> **Notice:** Generated client-side by Axion Ventures’ deterministic APP 1.7–1.9 technical inventory checker.',
    '> This is an **engineering inventory draft for legal counsel review, not legal advice**.',
    '> Statutory context: *Privacy Act 1988* (Cth) Schedule 1, APP 1.7–1.9 (commenced 10 December 2026; enforceable under s 13K).',
    '',
    '## Summary',
    `- Total systems inventoried: **${evaluated.length}**`,
    `- In-scope under APP 1.7: **${report.inScopeCount}** (Solely automated: ${report.solelyAutomatedCount}; Substantially & directly assisted: ${report.substantiallyAssistedCount})`,
    `- Refusal / hold / drop-off risk (APP 1.9): **${report.refusalRiskCount}**`,
    `- Mandatory APP 1.8 policy disclosure gaps detected: **${report.gapCount}**`,
    '',
    '## Policy Disclosure Checks',
    ...report.items.map(
      (item) => `- **${item.clause}: ${item.title}** [${wordingStatus[item.status]}]: ${item.summary}`,
    ),
    '',
    '## Technical Systems Inventory',
    '| System | Role | Personal Info Kinds | Decision Kind | APP 1.7 Status | APP 1.9 Refusal Risk |',
    '| --- | --- | --- | --- | --- | --- |',
    ...evaluated.map((s) => {
      const roleLabel =
        s.role === 'solely_automated'
          ? 'Solely automated'
          : s.role === 'substantially_assisted'
            ? 'Substantially & directly assists'
            : 'Support only';
      const statusLabel = s.inScope ? `IN SCOPE (${s.disclosureBucket})` : 'Out of scope';
      return `| ${s.name} | ${roleLabel} | ${s.personalInfoKinds} | ${s.decisionKind} | ${statusLabel} | ${s.app19RefusalNote ? 'Yes' : 'No'} |`;
    }),
    '',
    '---',
    'Prepared with https://axionventures.com.au/adm-check (Axion Ventures, Melbourne). Confirm final legal wording with qualified Australian privacy counsel.',
  ];
  return `${lines.join('\n')}\n`;
}
