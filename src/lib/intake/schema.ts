export type ClientNeed =
  | 'new-product'
  | 'improve-existing'
  | 'ai-remediation'
  | 'rescue'
  | 'fractional-support'
  | 'assessment'
  | 'unsure';

export type SoftwareMaturity =
  | 'idea'
  | 'prototype'
  | 'ai-built'
  | 'live-early'
  | 'live-production'
  | 'stalled';

export type BudgetBand = 'under-2k' | '2k-10k' | '10k-30k' | '30k-plus' | 'unsure';

export type FundingStatus =
  | 'bootstrapped'
  | 'revenue'
  | 'investor'
  | 'grant-or-org'
  | 'exploring';

export type Urgency = 'this-week' | 'this-month' | 'this-quarter' | 'flexible';

export type AcquisitionChannel = 'organic' | 'direct' | 'referral' | 'campaign' | 'unknown';

export interface IntakeAttribution {
  channel: AcquisitionChannel;
  source?: string;
  medium?: string;
  campaign?: string;
  landingPath?: string;
  referrerHost?: string;
}

export interface IntakeContact {
  name: string;
  email: string;
  organisation?: string;
  role?: string;
  notes?: string;
}

export interface IntakeDraft {
  need?: ClientNeed;
  desiredOutcome?: string;
  maturity?: SoftwareMaturity;
  challenges?: string[];
  projectUrl?: string;
  budgetBand?: BudgetBand;
  fundingStatus?: FundingStatus;
  urgency?: Urgency;
  contact?: Partial<IntakeContact>;
  attribution?: Partial<IntakeAttribution>;
  testMode?: boolean;
  website?: string;
}

export interface ValidatedIntake {
  need: ClientNeed;
  desiredOutcome: string;
  maturity: SoftwareMaturity;
  challenges: string[];
  projectUrl: string;
  budgetBand: BudgetBand;
  fundingStatus: FundingStatus;
  urgency: Urgency;
  contact: {
    name: string;
    email: string;
    organisation: string;
    role: string;
    notes: string;
  };
  attribution: IntakeAttribution;
  testMode: boolean;
}

export type IntakeStepId = 'need' | 'context' | 'constraints' | 'contact';

export interface OptionMeta<T extends string> {
  value: T;
  label: string;
  description: string;
}

export const NEED_OPTIONS: ReadonlyArray<OptionMeta<ClientNeed>> = [
  {
    value: 'new-product',
    label: 'Build a new product or tool',
    description: 'Design and build new web software from a clear business goal.',
  },
  {
    value: 'improve-existing',
    label: 'Improve existing software',
    description: 'Add features, clean up bottlenecks, or strengthen reliability.',
  },
  {
    value: 'ai-remediation',
    label: 'Fix or harden an AI-built app',
    description:
      'Stabilise software created with Claude Code, Cursor, Lovable, Bolt, Replit, or similar tools.',
  },
  {
    value: 'rescue',
    label: 'Rescue a stalled or fragile build',
    description: 'Take over an incomplete vendor build or an app breaking under real use.',
  },
  {
    value: 'fractional-support',
    label: 'Ongoing engineering support',
    description: 'Senior engineering direction and delivery on call without full-time hiring.',
  },
  {
    value: 'assessment',
    label: 'Independent technical assessment',
    description: 'Get an engineering second opinion before funding a build or handover.',
  },
  {
    value: 'unsure',
    label: 'Help working out what we need',
    description: 'Describe the situation plainly and we will recommend a practical first step.',
  },
];

export const MATURITY_OPTIONS: ReadonlyArray<OptionMeta<SoftwareMaturity>> = [
  {
    value: 'idea',
    label: 'Concept or requirements only',
    description: 'No application has been built yet.',
  },
  {
    value: 'ai-built',
    label: 'AI-generated prototype or app',
    description: 'Built quickly with AI tools and needs engineering review or hardening.',
  },
  {
    value: 'prototype',
    label: 'Early prototype or MVP',
    description: 'Demonstrates the idea, not yet hardened for ongoing users.',
  },
  {
    value: 'live-early',
    label: 'Live with early users or customers',
    description: 'In production, with rough edges slowing down changes.',
  },
  {
    value: 'live-production',
    label: 'Established production system',
    description: 'Critical to operations and requires careful evolution.',
  },
  {
    value: 'stalled',
    label: 'Stalled or handed over mid-build',
    description: 'Previous team or vendor stopped, or handover is incomplete.',
  },
];

export const CHALLENGE_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
  needs: ClientNeed[] | 'all';
}> = [
  {
    value: 'scope-clarity',
    label: 'Unsure what should be built first or what is realistic',
    needs: ['new-product', 'unsure', 'assessment'],
  },
  {
    value: 'fragile-changes',
    label: 'New changes keep breaking existing screens or workflows',
    needs: ['improve-existing', 'ai-remediation', 'rescue', 'fractional-support'],
  },
  {
    value: 'security-auth',
    label: 'Login, permissions, or data safety need proper checks',
    needs: ['ai-remediation', 'rescue', 'improve-existing', 'assessment'],
  },
  {
    value: 'performance-reliability',
    label: 'Slow pages, timeouts, or errors in production',
    needs: ['improve-existing', 'ai-remediation', 'rescue', 'fractional-support'],
  },
  {
    value: 'vendor-handover',
    label: 'Evaluating a contractor build or planning a clean handover',
    needs: ['assessment', 'rescue', 'fractional-support', 'unsure'],
  },
  {
    value: 'architecture-scale',
    label: 'Need technical direction before committing more budget',
    needs: 'all',
  },
  {
    value: 'no-internal-team',
    label: 'No in-house senior engineer to review or maintain the software',
    needs: 'all',
  },
];

export const BUDGET_OPTIONS: ReadonlyArray<OptionMeta<BudgetBand>> = [
  { value: 'under-2k', label: 'Under A$2,000', description: 'Small review or targeted fix.' },
  { value: '2k-10k', label: 'A$2,000 – A$10,000', description: 'Discovery, hardening, or focused sprint.' },
  { value: '10k-30k', label: 'A$10,000 – A$30,000', description: 'Substantial build or rescue scope.' },
  { value: '30k-plus', label: 'A$30,000+', description: 'Multi-stage delivery or ongoing partnership.' },
  { value: 'unsure', label: 'Not sure yet', description: 'We can help scope sensible options.' },
];

export const FUNDING_OPTIONS: ReadonlyArray<OptionMeta<FundingStatus>> = [
  { value: 'revenue', label: 'Funded by operating revenue', description: 'Existing business cashflow.' },
  { value: 'bootstrapped', label: 'Self-funded / bootstrapped', description: 'Personal or founder capital.' },
  { value: 'investor', label: 'External investment', description: 'Seed, angel, or institutional backing.' },
  { value: 'grant-or-org', label: 'Grant, non-profit, or public org', description: 'Approved or pending allocation.' },
  { value: 'exploring', label: 'Exploring before budgeting', description: 'Testing feasibility first.' },
];

export const URGENCY_OPTIONS: ReadonlyArray<OptionMeta<Urgency>> = [
  { value: 'this-week', label: 'Immediate (this week)', description: 'Live issue or time-critical decision.' },
  { value: 'this-month', label: 'This month', description: 'Ready to scope and begin shortly.' },
  { value: 'this-quarter', label: 'Within 1–3 months', description: 'Planning ahead of an upcoming milestone.' },
  { value: 'flexible', label: 'Flexible / exploratory', description: 'No fixed deadline yet.' },
];

const MAX = {
  outcome: 1200,
  url: 300,
  name: 100,
  email: 254,
  organisation: 120,
  role: 80,
  notes: 2500,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NEED_SET = new Set<string>(NEED_OPTIONS.map((o) => o.value));
const MATURITY_SET = new Set<string>(MATURITY_OPTIONS.map((o) => o.value));
const BUDGET_SET = new Set<string>(BUDGET_OPTIONS.map((o) => o.value));
const FUNDING_SET = new Set<string>(FUNDING_OPTIONS.map((o) => o.value));
const URGENCY_SET = new Set<string>(URGENCY_OPTIONS.map((o) => o.value));
const CHALLENGE_SET = new Set<string>(CHALLENGE_OPTIONS.map((o) => o.value));
const CHANNEL_SET = new Set<string>(['organic', 'direct', 'referral', 'campaign', 'unknown']);

export function topicToNeed(topic: string | null | undefined): ClientNeed {
  switch (topic) {
    case 'fde':
    case 'fractional-support':
    case 'client':
      return 'fractional-support';
    case 'ai-remediation':
    case 'prototype-rescue':
    case 'slopcheck':
    case 'deslop':
      return 'ai-remediation';
    case 'rescue':
      return 'rescue';
    case 'quote-review':
    case 'second-opinion':
    case 'discovery':
    case 'assessment':
    case 'assure':
    case 'tender-check':
      return 'assessment';
    case 'new-product':
      return 'new-product';
    case 'improve-existing':
      return 'improve-existing';
    default:
      return 'unsure';
  }
}

export function getChallengesForNeed(need: ClientNeed | undefined): typeof CHALLENGE_OPTIONS {
  if (!need) return CHALLENGE_OPTIONS;
  return CHALLENGE_OPTIONS.filter((c) => c.needs === 'all' || c.needs.includes(need));
}

export function shouldShowProjectUrl(draft: IntakeDraft): boolean {
  if (!draft.need) return false;
  if (draft.need === 'new-product' && draft.maturity === 'idea') return false;
  return draft.maturity !== 'idea';
}

export function shouldSuggestFreeSlopCheck(draft: IntakeDraft): boolean {
  return (
    draft.need === 'ai-remediation' ||
    draft.need === 'assessment' ||
    draft.maturity === 'ai-built'
  );
}

export function getVisibleSteps(draft: IntakeDraft): IntakeStepId[] {
  const steps: IntakeStepId[] = ['need', 'context', 'constraints', 'contact'];
  void draft;
  return steps;
}

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export type ValidationResult =
  | { ok: true; honeypot: boolean; data?: ValidatedIntake }
  | { ok: false; errors: Record<string, string>; message: string };

export function validateIntakePayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, errors: { form: 'Malformed intake payload.' }, message: 'Malformed request.' };
  }
  const input = raw as Record<string, unknown>;
  const honeypot = str(input.website, 200);
  if (honeypot) {
    return { ok: true, honeypot: true };
  }

  const errors: Record<string, string> = {};

  const needRaw = str(input.need, 40);
  const need: ClientNeed = NEED_SET.has(needRaw) ? (needRaw as ClientNeed) : 'unsure';

  const desiredOutcome = str(input.desiredOutcome, MAX.outcome);
  if (desiredOutcome.length < 10) {
    errors.desiredOutcome = 'Tell us briefly what you want to achieve (at least 10 characters).';
  }

  const maturityRaw = str(input.maturity, 40);
  const defaultMaturity: SoftwareMaturity = need === 'new-product' ? 'idea' : 'prototype';
  const maturity: SoftwareMaturity = MATURITY_SET.has(maturityRaw)
    ? (maturityRaw as SoftwareMaturity)
    : defaultMaturity;

  const challenges = Array.isArray(input.challenges)
    ? input.challenges
        .filter((c): c is string => typeof c === 'string' && CHALLENGE_SET.has(c))
        .slice(0, 7)
    : [];

  let projectUrl = str(input.projectUrl, MAX.url);
  if (projectUrl && !/^https?:\/\//i.test(projectUrl)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(projectUrl)) {
      projectUrl = `https://${projectUrl}`;
    }
  }

  const budgetRaw = str(input.budgetBand, 40);
  const budgetBand: BudgetBand = BUDGET_SET.has(budgetRaw) ? (budgetRaw as BudgetBand) : 'unsure';

  const fundingRaw = str(input.fundingStatus, 40);
  const fundingStatus: FundingStatus = FUNDING_SET.has(fundingRaw)
    ? (fundingRaw as FundingStatus)
    : 'exploring';

  const urgencyRaw = str(input.urgency, 40);
  const urgency: Urgency = URGENCY_SET.has(urgencyRaw) ? (urgencyRaw as Urgency) : 'flexible';

  const contactInput =
    input.contact && typeof input.contact === 'object'
      ? (input.contact as Record<string, unknown>)
      : {};

  const name = cleanLine(str(contactInput.name ?? input.name, MAX.name));
  const email = cleanLine(str(contactInput.email ?? input.email, MAX.email));
  const organisation = cleanLine(str(contactInput.organisation ?? input.organisation, MAX.organisation));
  const role = cleanLine(str(contactInput.role ?? input.role, MAX.role));
  const notes = str(contactInput.notes ?? input.notes, MAX.notes);

  if (name.length < 2) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      message: 'Please check the highlighted fields before sending.',
    };
  }

  const attrInput =
    input.attribution && typeof input.attribution === 'object'
      ? (input.attribution as Record<string, unknown>)
      : {};
  const rawChannel = str(attrInput.channel, 24);
  const attribution: IntakeAttribution = {
    channel: CHANNEL_SET.has(rawChannel) ? (rawChannel as AcquisitionChannel) : 'unknown',
    source: cleanLine(str(attrInput.source, 80)) || undefined,
    medium: cleanLine(str(attrInput.medium, 80)) || undefined,
    campaign: cleanLine(str(attrInput.campaign, 120)) || undefined,
    landingPath: cleanLine(str(attrInput.landingPath, 160)) || undefined,
    referrerHost: cleanLine(str(attrInput.referrerHost, 120)) || undefined,
  };

  return {
    ok: true,
    honeypot: false,
    data: {
      need,
      desiredOutcome,
      maturity,
      challenges,
      projectUrl,
      budgetBand,
      fundingStatus,
      urgency,
      contact: {
        name,
        email,
        organisation,
        role,
        notes,
      },
      attribution,
      testMode: input.testMode === true,
    },
  };
}

export interface InternalClientBrief {
  referenceId: string;
  recommendedTrack: string;
  prioritySignals: string[];
  subjectLine: string;
  summaryText: string;
  summaryMarkdown: string;
}

function labelFor<T extends string>(options: ReadonlyArray<OptionMeta<T>>, value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function buildInternalBrief(
  data: ValidatedIntake,
  referenceId = `AX-${Date.now().toString(36).toUpperCase()}`,
): InternalClientBrief {
  const needLabel = labelFor(NEED_OPTIONS, data.need);
  const maturityLabel = labelFor(MATURITY_OPTIONS, data.maturity);
  const budgetLabel = labelFor(BUDGET_OPTIONS, data.budgetBand);
  const fundingLabel = labelFor(FUNDING_OPTIONS, data.fundingStatus);
  const urgencyLabel = labelFor(URGENCY_OPTIONS, data.urgency);

  const challengeLabels = data.challenges.map(
    (c) => CHALLENGE_OPTIONS.find((opt) => opt.value === c)?.label ?? c,
  );

  let recommendedTrack = 'Discovery call -> Scoped On-call FDE';
  if (data.need === 'assessment') {
    recommendedTrack =
      data.budgetBand === 'under-2k' || data.budgetBand === 'unsure'
        ? 'A$690 Second Opinion (or SlopCheck Free first)'
        : 'A$690 Second Opinion / A$4,900 Platform Discovery';
  } else if (data.need === 'ai-remediation' || data.maturity === 'ai-built') {
    recommendedTrack = 'SlopCheck assessment -> Hardening / Rescue sprint';
  } else if (data.need === 'rescue') {
    recommendedTrack = 'Platform Discovery / Rescue & Stabilisation';
  } else if (data.need === 'fractional-support') {
    recommendedTrack = 'On-call Forward Deployed Engineering retainer';
  } else if (data.need === 'new-product') {
    recommendedTrack = 'Build-vs-buy scoping -> Incremental MVP delivery';
  }

  const prioritySignals: string[] = [];
  if (data.urgency === 'this-week' || data.urgency === 'this-month') {
    prioritySignals.push(`Near-term urgency (${urgencyLabel})`);
  }
  if (data.budgetBand === '10k-30k' || data.budgetBand === '30k-plus') {
    prioritySignals.push(`Substantial budget band (${budgetLabel})`);
  }
  if (data.fundingStatus === 'revenue' || data.fundingStatus === 'investor') {
    prioritySignals.push(`Funded (${fundingLabel})`);
  }
  if (prioritySignals.length === 0) {
    prioritySignals.push('Exploratory / early-stage qualification');
  }

  const prefix = data.testMode ? '[TEST] ' : '';
  const orgSuffix = data.contact.organisation ? ` (${data.contact.organisation})` : '';
  const subjectLine = `${prefix}Axion intake · ${needLabel} · ${data.contact.name}${orgSuffix}`;

  const attrParts = [
    `channel=${data.attribution.channel}`,
    data.attribution.source ? `source=${data.attribution.source}` : '',
    data.attribution.medium ? `medium=${data.attribution.medium}` : '',
    data.attribution.campaign ? `campaign=${data.attribution.campaign}` : '',
    data.attribution.landingPath ? `landing=${data.attribution.landingPath}` : '',
    data.attribution.referrerHost ? `referrer=${data.attribution.referrerHost}` : '',
  ].filter(Boolean);

  const lines = [
    `Reference: ${referenceId}${data.testMode ? ' [TEST RECORD]' : ''}`,
    `Contact: ${data.contact.name} <${data.contact.email}>`,
    `Organisation: ${data.contact.organisation || 'Not provided'}${data.contact.role ? ` (${data.contact.role})` : ''}`,
    '',
    `Primary need: ${needLabel}`,
    `Software maturity: ${maturityLabel}`,
    `Indicative budget: ${budgetLabel}`,
    `Funding context: ${fundingLabel}`,
    `Urgency: ${urgencyLabel}`,
    `Project / repo URL: ${data.projectUrl || 'Not provided'}`,
    '',
    'Desired outcome:',
    data.desiredOutcome,
    '',
    'Key challenges:',
    ...(challengeLabels.length > 0 ? challengeLabels.map((l) => `- ${l}`) : ['- None selected']),
    '',
    'Additional notes:',
    data.contact.notes || 'None provided',
    '',
    '--- Internal routing & attribution (do not expose to client) ---',
    `Suggested track: ${recommendedTrack}`,
    `Signals: ${prioritySignals.join('; ')}`,
    `Attribution: ${attrParts.join(' · ')}`,
  ];

  const summaryMarkdown = [
    `### Client Brief (${referenceId})${data.testMode ? ' [TEST RECORD]' : ''}`,
    `- **Primary need:** ${needLabel}`,
    `- **Maturity:** ${maturityLabel}`,
    `- **Budget / Funding / Urgency:** ${budgetLabel} · ${fundingLabel} · ${urgencyLabel}`,
    `- **Project URL:** ${data.projectUrl || 'Not provided'}`,
    `- **Suggested track:** ${recommendedTrack}`,
    `- **Attribution:** ${attrParts.join(', ')}`,
    '',
    '**Desired outcome:**',
    data.desiredOutcome,
    '',
    '**Challenges:**',
    ...(challengeLabels.length > 0 ? challengeLabels.map((l) => `- ${l}`) : ['- None selected']),
    data.contact.notes ? `\n**Notes:**\n${data.contact.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    referenceId,
    recommendedTrack,
    prioritySignals,
    subjectLine,
    summaryText: lines.join('\n'),
    summaryMarkdown,
  };
}
