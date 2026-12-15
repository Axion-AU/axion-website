export type AutomationRole =
  | 'solely_automated'
  | 'substantially_assisted'
  | 'support_only'
  | 'unsure';

export type TriState = 'yes' | 'no' | 'unsure';

export type EffectDirection = 'adverse' | 'beneficial' | 'mixed' | 'unsure';

export interface AdmSystemInput {
  id: string;
  name: string;
  personalInfoKinds: string;
  decisionKind: string;
  usesPersonalInfo: TriState;
  role: AutomationRole;
  significantEffect: TriState;
  effectDirection?: EffectDirection;
  includesRefusal: TriState;
  arrangedHow?: string;
}

export type DisclosureBucket =
  | 'solely_automated'
  | 'substantially_assisted'
  | 'out_of_scope'
  | 'unresolved';

export type ScopeStatus = 'in_scope' | 'out_of_scope' | 'unresolved';

export interface TriggerElement {
  id: 'personal_information' | 'decision_role' | 'significant_effect';
  label: string;
  status: 'met' | 'not_met' | 'unknown';
  detail: string;
}

export interface EvaluatedAdmSystem extends AdmSystemInput {
  scopeStatus: ScopeStatus;
  /** Legacy alias kept for callers that only need a boolean. True only for confirmed in-scope pathways. */
  inScope: boolean;
  disclosureBucket: DisclosureBucket;
  reasons: string[];
  unresolvedQuestions: string[];
  elements: TriggerElement[];
  app19RefusalNote: boolean;
}

export type FindingStatus =
  | 'covered'
  | 'specific_detected'
  | 'potential_gap'
  | 'confirmed_gap'
  | 'unresolved';

export type ManualVerification = 'verified' | 'confirmed_missing' | 'unsure';

export type ManualVerificationMap = Record<string, ManualVerification>;

export interface PolicyCheckItem {
  id: string;
  systemId: string;
  systemName: string;
  clause: string;
  title: string;
  status: FindingStatus;
  /** How the deterministic scan classified the wording before any manual verification. */
  scanResult: 'specific_detected' | 'generic_detected' | 'not_detected' | 'contradicted' | 'unresolved';
  contradiction: boolean;
  summary: string;
  evidence: string[];
  manualVerification?: ManualVerification;
  verifyPrompt: string;
  draftWording: string;
}

export interface PolicyCheckReport {
  inScopeCount: number;
  solelyAutomatedCount: number;
  substantiallyAssistedCount: number;
  unresolvedScopeCount: number;
  outOfScopeCount: number;
  refusalRiskCount: number;
  confirmedGapCount: number;
  potentialGapCount: number;
  unresolvedCount: number;
  coveredCount: number;
  specificDetectedCount: number;
  contradictionCount: number;
  /** Legacy gap counter. It counts confirmed gaps only, so a clean keyword match can no longer produce a false pass. */
  gapCount: number;
  items: PolicyCheckItem[];
}

export const wordingStatus: Record<FindingStatus, string> = {
  covered: 'Covered (manually verified)',
  specific_detected: 'Specific wording detected. Manual verification required.',
  potential_gap: 'Potential gap. Manual verification required.',
  confirmed_gap: 'Confirmed gap.',
  unresolved: 'Unresolved. More information needed.',
};

export const SAMPLE_ADM_SYSTEMS: AdmSystemInput[] = [
  {
    id: 'credit-hold-engine',
    name: 'Instant Credit-Limit Hold Engine',
    personalInfoKinds: 'Income band, repayment history, account tenure, device risk signals',
    decisionKind: 'Automatic credit-limit freeze or temporary account restriction',
    usesPersonalInfo: 'yes',
    role: 'solely_automated',
    significantEffect: 'yes',
    effectDirection: 'adverse',
    includesRefusal: 'yes',
    arrangedHow: 'Procured and configured software',
  },
  {
    id: 'eligibility-scorer',
    name: 'AI Application Eligibility Scorer',
    personalInfoKinds: 'Identity verification data, employment status, bank-feed summary',
    decisionKind: 'Risk tiering and pre-decline scoring reviewed by an underwriter',
    usesPersonalInfo: 'yes',
    role: 'substantially_assisted',
    significantEffect: 'yes',
    effectDirection: 'adverse',
    includesRefusal: 'yes',
    arrangedHow: 'Procured software used by staff',
  },
  {
    id: 'resume-shortlister',
    name: 'LLM Candidate Shortlister',
    personalInfoKinds: 'Resume text, employment dates, qualifications, suburb',
    decisionKind: 'Candidate ranking and initial interview shortlist filtering',
    usesPersonalInfo: 'yes',
    role: 'substantially_assisted',
    significantEffect: 'yes',
    effectDirection: 'adverse',
    includesRefusal: 'yes',
    arrangedHow: 'In-house software',
  },
  {
    id: 'error-log-summariser',
    name: 'Internal Error-Log Summariser',
    personalInfoKinds: 'None (redacted stack traces and HTTP status codes only)',
    decisionKind: 'Daily engineering triage digest',
    usesPersonalInfo: 'no',
    role: 'support_only',
    significantEffect: 'no',
    effectDirection: 'unsure',
    includesRefusal: 'no',
    arrangedHow: 'In-house software',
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

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function evaluateAdmSystem(system: AdmSystemInput): EvaluatedAdmSystem {
  const reasons: string[] = [];
  const unresolvedQuestions: string[] = [];

  const piElement: TriggerElement =
    system.usesPersonalInfo === 'yes'
      ? {
          id: 'personal_information',
          label: 'Uses personal information',
          status: 'met',
          detail: 'Recorded as using personal information.',
        }
      : system.usesPersonalInfo === 'no'
        ? {
            id: 'personal_information',
            label: 'Uses personal information',
            status: 'not_met',
            detail: 'APP 1.7 requires a computer program operated using personal information.',
          }
        : {
            id: 'personal_information',
            label: 'Uses personal information',
            status: 'unknown',
            detail: 'Not yet established whether this pathway uses personal information.',
          };

  const roleElement: TriggerElement =
    system.role === 'solely_automated'
      ? {
          id: 'decision_role',
          label: 'Makes a decision',
          status: 'met',
          detail: 'Recorded as making decisions solely by computer program.',
        }
      : system.role === 'substantially_assisted'
        ? {
            id: 'decision_role',
            label: 'Substantially and directly assists a decision',
            status: 'met',
            detail: 'Recorded as doing something substantially and directly related to making a decision.',
          }
        : system.role === 'support_only'
          ? {
              id: 'decision_role',
              label: 'Makes a decision',
              status: 'not_met',
              detail: 'Recorded as support only, with no role in making a decision.',
            }
          : {
              id: 'decision_role',
              label: 'Decision role',
              status: 'unknown',
              detail: 'Not yet established how much this pathway influences a decision about a person.',
            };

  const effectElement: TriggerElement =
    system.significantEffect === 'yes'
      ? {
          id: 'significant_effect',
          label: 'Significant effect reasonably expected',
          status: 'met',
          detail: 'Recorded as reasonably expected to significantly affect rights or interests.',
        }
      : system.significantEffect === 'no'
        ? {
            id: 'significant_effect',
            label: 'Significant effect reasonably expected',
            status: 'not_met',
            detail: 'Recorded as not reasonably expected to significantly affect rights or interests.',
          }
        : {
            id: 'significant_effect',
            label: 'Significant effect reasonably expected',
            status: 'unknown',
            detail: 'Not yet established whether the effect on rights or interests is significant.',
          };

  const elements = [piElement, roleElement, effectElement];

  if (piElement.status === 'unknown') {
    unresolvedQuestions.push('Does operating this pathway use personal information about individuals?');
  }
  if (roleElement.status === 'unknown') {
    unresolvedQuestions.push(
      'Does this pathway make a decision, or do something substantially and directly related to making a decision about a person?',
    );
  }
  if (effectElement.status === 'unknown') {
    unresolvedQuestions.push(
      'Could a decision through this pathway reasonably be expected to significantly affect an individual\u2019s rights or interests?',
    );
  }
  if (system.usesPersonalInfo === 'yes' && !hasText(system.personalInfoKinds)) {
    unresolvedQuestions.push('List the kinds of personal information used in operating this pathway.');
  }
  if (
    system.usesPersonalInfo === 'yes' &&
    /^\s*none\b/i.test(system.personalInfoKinds)
  ) {
    unresolvedQuestions.push(
      'The personal information kinds field says none while the pathway is recorded as using personal information. Confirm which answer is correct.',
    );
  }
  if ((system.role === 'solely_automated' || system.role === 'substantially_assisted') && !hasText(system.decisionKind)) {
    unresolvedQuestions.push('Describe the kind of decision this pathway makes or assists.');
  }
  if (system.significantEffect === 'yes' && (system.effectDirection ?? 'unsure') === 'unsure') {
    unresolvedQuestions.push(
      'Record whether the significant effect is beneficial, adverse, or mixed. APP 1.7 does not limit significant effects to adverse outcomes.',
    );
  }
  if ((system.role === 'solely_automated' || system.role === 'substantially_assisted') && !system.arrangedHow?.trim()) {
    unresolvedQuestions.push(
      'Record how the organisation arranged for this program, such as in-house software, procured or configured software, software staff are directed to use, or a third party operating it on the organisation’s behalf.',
    );
  }
  if (system.includesRefusal === 'unsure' && system.role !== 'support_only') {
    unresolvedQuestions.push(
      'Can this pathway refuse, decline, hold, filter out, or fail to make a decision about a person? Under APP 1.9, making a decision includes refusing or failing to make a decision.',
    );
  }

  const anyNotMet = elements.some((element) => element.status === 'not_met');
  const anyUnknown = elements.some((element) => element.status === 'unknown');

  let scopeStatus: ScopeStatus = 'in_scope';
  if (anyNotMet) {
    scopeStatus = 'out_of_scope';
  } else if (anyUnknown) {
    scopeStatus = 'unresolved';
  }

  const disclosureBucket: DisclosureBucket =
    scopeStatus === 'out_of_scope'
      ? 'out_of_scope'
      : scopeStatus === 'unresolved'
        ? 'unresolved'
        : system.role === 'solely_automated'
          ? 'solely_automated'
          : 'substantially_assisted';

  if (scopeStatus === 'in_scope') {
    reasons.push(
      disclosureBucket === 'solely_automated'
        ? 'Triggers APP 1.7. APP 1.8(a) and APP 1.8(b) disclosure is required for this pathway.'
        : 'Triggers APP 1.7. APP 1.8(a) and APP 1.8(c) disclosure is required for this pathway.',
    );
  } else if (scopeStatus === 'unresolved') {
    reasons.push('APP 1.7 scope is unresolved on the current answers. Answer the open questions before treating this pathway as out of scope.');
  } else {
    reasons.push('Out of scope on the current recorded answers. Revisit if the pathway, its inputs, or its effect on people changes.');
  }

  const app19RefusalNote = scopeStatus === 'in_scope' && system.includesRefusal === 'yes';
  if (app19RefusalNote) {
    reasons.push('APP 1.9 applies to this pathway because refusals, holds, filtering, or failures to decide are recorded outcomes.');
  }

  const effectDirection = system.effectDirection ?? 'unsure';

  return {
    ...system,
    effectDirection,
    scopeStatus,
    inScope: scopeStatus === 'in_scope',
    disclosureBucket,
    reasons,
    unresolvedQuestions,
    elements,
    app19RefusalNote,
  };
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'of', 'or', 'and', 'to', 'for', 'in', 'on', 'by', 'with', 'as', 'at',
  'is', 'are', 'be', 'this', 'that', 'it', 'its', 'when', 'where', 'which', 'who',
  'your', 'you', 'our', 'we', 'they', 'them', 'their', 'can', 'could', 'may', 'might',
  'including', 'include', 'includes', 'used', 'using', 'use', 'uses', 'made', 'make',
  'makes', 'decision', 'decisions', 'program', 'programs', 'computer', 'automated',
  'automatic', 'personal', 'information', 'data', 'details', 'detail', 'kind', 'kinds',
  'type', 'types', 'category', 'categories', 'none', 'only', 'redacted',
]);

function stem(token: string): string {
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(stem);
}

function distinctiveTokens(text: string): Set<string> {
  return new Set(
    tokenize(text).filter((token) => token.length >= 4 && !STOPWORDS.has(token)),
  );
}

const PI_CATEGORY_SYNONYMS: Array<{ category: string; terms: string[] }> = [
  { category: 'identity and contact', terms: ['identity', 'name', 'contact', 'email', 'address', 'phone', 'suburb', 'location', 'postcode', 'dob', 'birth'] },
  { category: 'financial', terms: ['income', 'repayment', 'credit', 'bank', 'salary', 'debt', 'transaction', 'financial', 'account', 'tenure', 'balance', 'limit'] },
  { category: 'employment and qualifications', terms: ['employment', 'job', 'resume', 'cv', 'qualification', 'work', 'career', 'employer', 'occupation'] },
  { category: 'device and usage', terms: ['device', 'browser', 'usage', 'behaviour', 'fingerprint', 'ip'] },
  { category: 'health', terms: ['health', 'medical', 'disability', 'clinical', 'patient'] },
  { category: 'eligibility and account history', terms: ['eligibility', 'membership', 'subscriber', 'tenant', 'application', 'account'] },
];

function piCategoriesIn(text: string): Set<string> {
  const tokens = new Set(tokenize(text));
  const found = new Set<string>();
  for (const group of PI_CATEGORY_SYNONYMS) {
    if (group.terms.some((term) => tokens.has(stem(term)))) {
      found.add(group.category);
    }
  }
  return found;
}

function splitSentences(policyText: string): string[] {
  return policyText
    .replace(/\r\n/g, '\n')
    .split(/\n+|(?<=[.!?;:])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

const ADM_CONTEXT =
  /\b(automated|automatically|computer program|computerised|computerized|software|algorithm(?:ic)?|artificial intelligence|machine learning|program|system|tool|ai)\b/i;
const PREDICATION =
  /\b(use[sd]?|used|using|include[sd]?|including|check(?:s|ed|ing)?|score[sd]?|scores|rank(?:s|ed|ing)?|flag(?:s|ged|ging)?|filter(?:s|ed|ing)?|recommend(?:s|ed)?|decide[sd]?|determin(?:e|es|ed|ing)|make[sd]?|made|assist(?:s|ed)?|support(?:s|ed)?|shortlist(?:s|ed)?|advis(?:e|es|ed)|assess(?:es|ed|ment)?|review(?:s|ed|ing)?|assign(?:s|ed|ing)?|operat(?:e|es|ed|ing)|based on|draws on|rel(?:y|ies)|relies)\b/i;
const SOLELY_CONTEXT =
  /\b(solely by|solely automated|made solely|taken solely|determined solely|without (?:meaningful )?human (?:review|intervention|involvement)|without (?:a )?(?:person|staff member|reviewer)|no human (?:review|intervention|involvement)|on its own|automatically (?:decide[sd]?|determin\w+|refus\w+|declin\w+|freez\w+|hold\w+|block\w+))\b/i;
const ASSISTED_CONTEXT =
  /\b(substantially and directly|substantially assists?|materially assists?|helps? (?:determin\w+|decide|staff|review\w+)|assists? (?:in|staff|our team|a reviewer|the decision)|supports? (?:a|the|our|staff)|recommend(?:s|ed)? to|flags? (?:for|to)|scores? (?:for|to)|ranks? (?:for|to)|shortlists? (?:for|to)|prepares? (?:for|a) (?:review|decision)|used by (?:our )?(?:staff|team|reviewer|underwriter|caseworker)|reviewed by (?:our )?(?:staff|team|reviewer|underwriter|human|person|caseworker)|human (?:review|oversight|involvement))\b/i;
const REFUSAL_TERMS =
  /\b(refus(?:e|es|ed|al|ing)|declin(?:e|es|ed|ing)|reject(?:s|ed|ion)?|fail(?:ure)? to (?:make|decide)|fails to (?:make|decide)|failing to (?:make|decide)|turn(?:ed|s)? away|ineligib\w+|block(?:s|ed)?|hold(?:s)?|freez(?:e|es)|filter(?:s|ed)? (?:out|off)|drop(?:s|ped)? off|excluded|not proceed)\b/i;

function negatesAutomatedDecisionMaking(sentence: string): boolean {
  return (
    /\b(do not|does not|did not|doesn't|don't|never|not)\s+(?:use|uses|used|using|make|makes|made|deploy|rely on|operate)\b/i.test(sentence) ||
    /\bno\s+(?:automated|computer|algorithmic|solely)\b/i.test(sentence) ||
    /\bwithout\s+(?:using|automated|computer programs?|software|algorithms?)\b/i.test(sentence) ||
    /\bnot\s+(?:automated|solely|by computer|by software|using automated)\b/i.test(sentence)
  );
}

function negatesSolely(sentence: string): boolean {
  return (
    negatesAutomatedDecisionMaking(sentence) ||
    /\bno (?:decisions? )?(?:are|is) made solely\b/i.test(sentence) ||
    /\bnever made solely\b/i.test(sentence) ||
    /\bnot (?:made|taken|determined) solely\b/i.test(sentence)
  );
}

function negatesAssisted(sentence: string): boolean {
  return (
    negatesAutomatedDecisionMaking(sentence) ||
    /\bnot (?:substantially|materially) (?:assisted|related)\b/i.test(sentence) ||
    /\bno (?:decisions? )?(?:are|is) (?:substantially|materially) assisted\b/i.test(sentence)
  );
}

function excerpt(sentence: string): string {
  const trimmed = sentence.trim().replace(/\s+/g, ' ');
  return trimmed.length > 280 ? `${trimmed.slice(0, 277)}...` : trimmed;
}

function draftForPersonalInformation(system: EvaluatedAdmSystem): string {
  const kinds = hasText(system.personalInfoKinds) ? system.personalInfoKinds.trim() : '[list the kinds of personal information]';
  return `Our software uses ${kinds} when it operates in connection with ${system.decisionKind.trim() || '[describe the decision]'}.`;
}

function draftForSolely(system: EvaluatedAdmSystem): string {
  const decision = system.decisionKind.trim() || '[describe the decision]';
  const refusalClause =
    system.includesRefusal === 'yes'
      ? ' This includes cases where the outcome is a refusal, a hold, or a failure to make a decision.'
      : '';
  return `Decisions that are ${decision.charAt(0).toLowerCase()}${decision.slice(1)} are made solely by our computer programs.${refusalClause}`;
}

function draftForAssisted(system: EvaluatedAdmSystem): string {
  const decision = system.decisionKind.trim() || '[describe the decision]';
  const refusalClause =
    system.includesRefusal === 'yes'
      ? ' This includes cases where the outcome is a refusal, a hold, filtering out, or a failure to make a decision.'
      : '';
  return `Our computer programs do something substantially and directly related to ${decision.charAt(0).toLowerCase()}${decision.slice(1)}.${refusalClause}`;
}

interface ScanOutcome {
  scanResult: PolicyCheckItem['scanResult'];
  evidence: string[];
  matchedDetail: string;
}

function scanPersonalInformation(
  sentences: string[],
  system: EvaluatedAdmSystem,
): ScanOutcome {
  const negationEvidence = sentences.filter((sentence) => negatesAutomatedDecisionMaking(sentence));
  if (negationEvidence.length > 0) {
    return {
      scanResult: 'contradicted',
      evidence: negationEvidence.slice(0, 3).map(excerpt),
      matchedDetail: 'The policy states that automated decision-making is not used, which contradicts the inventoried pathway.',
    };
  }

  const expectedCategories = piCategoriesIn(system.personalInfoKinds);
  const expectedTokens = distinctiveTokens(system.personalInfoKinds);

  const specific = sentences.filter((sentence) => {
    if (!ADM_CONTEXT.test(sentence) || !PREDICATION.test(sentence)) return false;
    const sentenceCategories = piCategoriesIn(sentence);
    const categoryHit = [...expectedCategories].some((category) => sentenceCategories.has(category));
    const sentenceTokens = new Set(tokenize(sentence));
    const tokenHits = [...expectedTokens].filter((token) => sentenceTokens.has(token));
    return categoryHit || tokenHits.length >= 2;
  });
  if (specific.length > 0) {
    return {
      scanResult: 'specific_detected',
      evidence: specific.slice(0, 3).map(excerpt),
      matchedDetail: `Wording links kinds of personal information (${system.personalInfoKinds}) to an automated program in the same sentence.`,
    };
  }

  const generic = sentences.filter(
    (sentence) =>
      ADM_CONTEXT.test(sentence) &&
      (/\bpersonal information\b/i.test(sentence) || expectedTokens.size === 0),
  );
  if (generic.length > 0) {
    return {
      scanResult: 'generic_detected',
      evidence: generic.slice(0, 3).map(excerpt),
      matchedDetail: 'The policy mentions personal information in connection with automated systems, but the scan did not find the inventoried kinds named for this pathway.',
    };
  }

  return {
    scanResult: 'not_detected',
    evidence: [],
    matchedDetail: 'The scan did not find wording that links the inventoried kinds of personal information to an automated program for this pathway.',
  };
}

function decisionTokenHits(sentence: string, expected: Set<string>): string[] {
  const sentenceTokens = new Set(tokenize(sentence));
  return [...expected].filter((token) => sentenceTokens.has(token));
}

function scanDecisionKind(
  sentences: string[],
  system: EvaluatedAdmSystem,
  bucket: 'solely_automated' | 'substantially_assisted',
): ScanOutcome {
  const solely = bucket === 'solely_automated';
  const contextTest = solely ? SOLELY_CONTEXT : ASSISTED_CONTEXT;
  const negates = solely ? negatesSolely : negatesAssisted;
  const label = solely ? 'solely automated' : 'substantially and directly assisted';

  const negationEvidence = sentences.filter((sentence) => negates(sentence));
  if (negationEvidence.length > 0) {
    return {
      scanResult: 'contradicted',
      evidence: negationEvidence.slice(0, 3).map(excerpt),
      matchedDetail: `The policy denies ${label} decisions, which contradicts the inventoried pathway.`,
    };
  }

  const expectedTokens = distinctiveTokens(system.decisionKind);
  const specific = sentences.filter((sentence) => {
    if (!contextTest.test(sentence) || !PREDICATION.test(sentence)) return false;
    const hits = decisionTokenHits(sentence, expectedTokens);
    return hits.length >= 2 || hits.length === 1;
  });
  if (specific.length > 0) {
    return {
      scanResult: 'specific_detected',
      evidence: specific.slice(0, 3).map(excerpt),
      matchedDetail: `Wording in a ${label} context matches the inventoried decision kind: ${system.decisionKind}.`,
    };
  }

  const generic = sentences.filter((sentence) => contextTest.test(sentence) && PREDICATION.test(sentence));
  if (generic.length > 0) {
    return {
      scanResult: 'generic_detected',
      evidence: generic.slice(0, 3).map(excerpt),
      matchedDetail: `The policy describes ${label} decisions in general terms, but the scan did not match this pathway's decision kind.`,
    };
  }

  return {
    scanResult: 'not_detected',
    evidence: [],
    matchedDetail: `The scan did not find ${label} decision wording for this pathway.`,
  };
}

function scanRefusal(sentences: string[], system: EvaluatedAdmSystem): ScanOutcome {
  const expectedTokens = distinctiveTokens(system.decisionKind);
  const specific = sentences.filter(
    (sentence) =>
      REFUSAL_TERMS.test(sentence) &&
      PREDICATION.test(sentence) &&
      (decisionTokenHits(sentence, expectedTokens).length >= 1 || ADM_CONTEXT.test(sentence)),
  );
  if (specific.length > 0) {
    return {
      scanResult: 'specific_detected',
      evidence: specific.slice(0, 3).map(excerpt),
      matchedDetail: 'Refusal, hold, filtering, or failure wording appears alongside this decision kind.',
    };
  }
  const generic = sentences.filter((sentence) => REFUSAL_TERMS.test(sentence));
  if (generic.length > 0) {
    return {
      scanResult: 'generic_detected',
      evidence: generic.slice(0, 3).map(excerpt),
      matchedDetail: 'The policy mentions declines, holds, or similar outcomes in general terms, but not clearly for this pathway.',
    };
  }
  return {
    scanResult: 'not_detected',
    evidence: [],
    matchedDetail: 'The scan did not find refusal or failure wording for this pathway.',
  };
}

function toFindingStatus(
  scanResult: PolicyCheckItem['scanResult'],
  manual?: ManualVerification,
): FindingStatus {
  if (manual === 'verified') return 'covered';
  if (manual === 'confirmed_missing') return 'confirmed_gap';
  if (manual === 'unsure') return 'unresolved';
  if (scanResult === 'specific_detected') return 'specific_detected';
  if (scanResult === 'contradicted') return 'confirmed_gap';
  if (scanResult === 'unresolved') return 'unresolved';
  return 'potential_gap';
}

function manualSuffix(manual?: ManualVerification): string {
  if (manual === 'verified') return ' A reviewer marked this item as verified against the policy text.';
  if (manual === 'confirmed_missing') return ' A reviewer confirmed this disclosure is missing.';
  if (manual === 'unsure') return ' A reviewer recorded this item as not sure.';
  return '';
}

export function checkPolicyDisclosures(
  policyText: string,
  systems: AdmSystemInput[],
  manualVerification: ManualVerificationMap = {},
): PolicyCheckReport {
  const evaluated = systems.map(evaluateAdmSystem);
  const sentences = splitSentences(policyText);
  const items: PolicyCheckItem[] = [];

  for (const system of evaluated) {
    if (system.scopeStatus === 'out_of_scope') continue;

    if (system.scopeStatus === 'unresolved') {
      const id = `${system.id}:app_1_7`;
      const manual = manualVerification[id];
      items.push({
        id,
        systemId: system.id,
        systemName: system.name,
        clause: 'APP 1.7',
        title: 'Scope not yet established for this pathway',
        status: toFindingStatus('unresolved', manual),
        scanResult: 'unresolved',
        contradiction: false,
        summary: `This pathway cannot be treated as out of scope yet. Open questions: ${system.unresolvedQuestions.join(' ')}${manualSuffix(manual)}`,
        evidence: system.unresolvedQuestions,
        manualVerification: manual,
        verifyPrompt:
          'Answer each open question from workflow evidence, then record whether the pathway makes a decision or substantially and directly assists one.',
        draftWording: '',
      });
      continue;
    }

    const bucket = system.disclosureBucket === 'solely_automated' ? 'solely_automated' : 'substantially_assisted';

    const piId = `${system.id}:app_1_8_a`;
    const piScan = scanPersonalInformation(sentences, system);
    const piManual = manualVerification[piId];
    items.push({
      id: piId,
      systemId: system.id,
      systemName: system.name,
      clause: 'APP 1.8(a)',
      title: `Kinds of personal information for ${system.name}`,
      status: toFindingStatus(piScan.scanResult, piManual),
      scanResult: piScan.scanResult,
      contradiction: piScan.scanResult === 'contradicted',
      summary: `${piScan.matchedDetail}${manualSuffix(piManual)}`,
      evidence: piScan.evidence,
      manualVerification: piManual,
      verifyPrompt: `Confirm the live policy names these kinds for this pathway: ${system.personalInfoKinds}. Check that the wording covers ordinary descriptions of the same information, not only the exact labels used here.`,
      draftWording: draftForPersonalInformation(system),
    });

    const decisionId = `${system.id}:${bucket === 'solely_automated' ? 'app_1_8_b' : 'app_1_8_c'}`;
    const decisionScan = scanDecisionKind(sentences, system, bucket);
    const decisionManual = manualVerification[decisionId];

    // APP 1.9 is an interpretation provision for APP 1.7 and APP 1.8, not a separate disclosure bucket.
    // Refusal and failure outcomes therefore sit inside the decision kind finding for this pathway.
    let combinedScan = decisionScan;
    let refusalNote = '';
    if (system.includesRefusal === 'yes') {
      const refusalScan = scanRefusal(sentences, system);
      refusalNote = ` Refusal and failure outcomes: ${refusalScan.matchedDetail}`;
      if (decisionScan.scanResult !== 'contradicted') {
        if (refusalScan.scanResult === 'contradicted') {
          combinedScan = refusalScan;
        } else if (decisionScan.scanResult === 'specific_detected' && refusalScan.scanResult !== 'specific_detected') {
          combinedScan = {
            scanResult: refusalScan.scanResult,
            evidence: [...decisionScan.evidence, ...refusalScan.evidence],
            matchedDetail: `${decisionScan.matchedDetail} The decision kind was detected, but refusal, hold, filtering, or failure outcomes for this pathway were not specifically detected.`,
          };
        } else if (decisionScan.scanResult !== 'specific_detected') {
          combinedScan = {
            scanResult: decisionScan.scanResult,
            evidence: [...decisionScan.evidence, ...refusalScan.evidence],
            matchedDetail: `${decisionScan.matchedDetail} ${refusalScan.matchedDetail}`,
          };
        }
      }
    } else if (system.includesRefusal === 'unsure') {
      refusalNote =
        ' It is not yet recorded whether this pathway can refuse, hold, filter out, or fail to decide. Confirm the outcome set from workflow evidence, because under APP 1.9 making a decision includes refusing or failing to make a decision.';
    }

    const verifyParts = [
      `Confirm the live policy discloses this kind of decision: ${system.decisionKind}.`,
      'Include beneficial and adverse outcomes where they arise through this pathway.',
    ];
    if (system.includesRefusal === 'yes') {
      verifyParts.push(
        'Confirm the wording covers refusals, holds, filtering out, and failures to decide within this decision kind, including silent drop off where it occurs.',
      );
    } else if (system.includesRefusal === 'unsure') {
      verifyParts.push('Confirm from the workflow whether refusal, hold, filtering out, or failure outcomes occur through this pathway.');
    }
    if ((system.effectDirection ?? 'unsure') === 'unsure') {
      verifyParts.push('Record whether the significant effect is beneficial, adverse, or mixed.');
    }

    items.push({
      id: decisionId,
      systemId: system.id,
      systemName: system.name,
      clause: bucket === 'solely_automated' ? 'APP 1.8(b)' : 'APP 1.8(c)',
      title:
        bucket === 'solely_automated'
          ? `Solely automated decisions for ${system.name}`
          : `Substantially assisted decisions for ${system.name}`,
      status: toFindingStatus(combinedScan.scanResult, decisionManual),
      scanResult: combinedScan.scanResult,
      contradiction: combinedScan.scanResult === 'contradicted',
      summary: `${combinedScan.matchedDetail}${refusalNote}${manualSuffix(decisionManual)}`,
      evidence: combinedScan.evidence,
      manualVerification: decisionManual,
      verifyPrompt: verifyParts.join(' '),
      draftWording: bucket === 'solely_automated' ? draftForSolely(system) : draftForAssisted(system),
    });
  }

  const inScopeSystems = evaluated.filter((system) => system.scopeStatus === 'in_scope');

  const confirmedGapCount = items.filter((item) => item.status === 'confirmed_gap').length;
  const potentialGapCount = items.filter((item) => item.status === 'potential_gap').length;
  const unresolvedCount = items.filter((item) => item.status === 'unresolved').length;
  const coveredCount = items.filter((item) => item.status === 'covered').length;
  const specificDetectedCount = items.filter((item) => item.status === 'specific_detected').length;
  const contradictionCount = items.filter((item) => item.contradiction).length;

  return {
    inScopeCount: inScopeSystems.length,
    solelyAutomatedCount: inScopeSystems.filter((system) => system.disclosureBucket === 'solely_automated').length,
    substantiallyAssistedCount: inScopeSystems.filter(
      (system) => system.disclosureBucket === 'substantially_assisted',
    ).length,
    unresolvedScopeCount: evaluated.filter((system) => system.scopeStatus === 'unresolved').length,
    outOfScopeCount: evaluated.filter((system) => system.scopeStatus === 'out_of_scope').length,
    refusalRiskCount: inScopeSystems.filter((system) => system.app19RefusalNote).length,
    confirmedGapCount,
    potentialGapCount,
    unresolvedCount,
    coveredCount,
    specificDetectedCount,
    contradictionCount,
    gapCount: confirmedGapCount,
    items,
  };
}

export function generateDraftDisclosure(systems: AdmSystemInput[]): string[] {
  const evaluated = systems.map(evaluateAdmSystem).filter((system) => system.scopeStatus === 'in_scope');
  const lines: string[] = [];
  for (const system of evaluated) {
    lines.push(draftForPersonalInformation(system));
    lines.push(
      system.disclosureBucket === 'solely_automated' ? draftForSolely(system) : draftForAssisted(system),
    );
  }
  return lines;
}

export interface EvidenceOptions {
  mode: 'demonstration' | 'assessment';
  entityStatus?: string;
  manualVerification?: ManualVerificationMap;
}

export function renderEvidenceMarkdown(
  systems: AdmSystemInput[],
  report: PolicyCheckReport,
  options: EvidenceOptions = { mode: 'assessment' },
): string {
  const evaluated = systems.map(evaluateAdmSystem);
  const draftLines = generateDraftDisclosure(systems);
  const lines: string[] = [
    '# Technical ADM systems inventory and APP 1.8 wording review',
    '',
    '> Notice: Generated client side by the deterministic APP 1.7 to 1.9 technical inventory checker.',
    '> This is an engineering inventory draft for legal counsel review, not legal advice.',
    '> Statutory context: Privacy Act 1988 (Cth) Schedule 1, APP 1.7 to 1.9, commenced 10 December 2026.',
    `> Assessment type: ${options.mode === 'demonstration' ? 'Demonstration data. Do not rely on this export as a real assessment.' : 'Assessment entered in this browser.'}`,
    `> Organisation APP status recorded in the checker: ${options.entityStatus ?? 'Not recorded. Confirm APP entity status and any small business operator exemption position under section 6D before relying on this export.'}`,
    '',
    '## Summary',
    `- Total pathways inventoried: ${evaluated.length}`,
    `- Confirmed in scope under APP 1.7: ${report.inScopeCount} (solely automated: ${report.solelyAutomatedCount}; substantially and directly assisted: ${report.substantiallyAssistedCount})`,
    `- Scope unresolved: ${report.unresolvedScopeCount}`,
    `- Out of scope on current answers: ${report.outOfScopeCount}`,
    `- Refusal, hold, filtering, or failure risk (APP 1.9): ${report.refusalRiskCount}`,
    `- Confirmed gaps: ${report.confirmedGapCount}`,
    `- Potential gaps: ${report.potentialGapCount}`,
    `- Unresolved items: ${report.unresolvedCount}`,
    `- Specific wording detected before manual verification: ${report.specificDetectedCount}`,
    `- Covered after manual verification: ${report.coveredCount}`,
    `- Contradictions between policy wording and inventory: ${report.contradictionCount}`,
    '',
    '## Findings by decision pathway',
    ...(report.items.length > 0
      ? report.items.flatMap((item) => [
          `- ${item.clause} (${item.systemName}): ${item.title} [${wordingStatus[item.status]}]`,
          `  Finding: ${item.summary}`,
          `  Scan result: ${item.scanResult}`,
          ...(item.evidence.length > 0
            ? item.evidence.map((entry) => `  Evidence: ${entry}`)
            : ['  Evidence: none detected by the deterministic scan.']),
          ...(item.manualVerification
            ? [`  Manual verification recorded: ${item.manualVerification}.`]
            : ['  Manual verification: not recorded. Complete the verification prompt in the checker before relying on this finding.']),
          `  Verify: ${item.verifyPrompt}`,
          ...(item.draftWording ? [`  Draft wording: ${item.draftWording}`] : []),
        ])
      : ['No findings. No in-scope or unresolved pathways were inventoried.']),
    '',
    '## Draft disclosure wording for legal review',
    ...(draftLines.length > 0
      ? draftLines.map((line) => `- ${line}`)
      : ['No draft wording generated because no pathway is currently confirmed in scope.']),
    '',
    '## Technical systems inventory',
    '| Pathway | APP 1.7 scope | Disclosure bucket | Kinds of personal information | Decision kind | Significant effect | Refusal or failure outcomes |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...evaluated.map((system) => {
      const effect =
        system.significantEffect === 'yes'
          ? `Yes (${system.effectDirection ?? 'unsure'})`
          : system.significantEffect === 'no'
            ? 'No'
            : 'Not sure';
      const refusal =
        system.includesRefusal === 'yes' ? 'Yes' : system.includesRefusal === 'no' ? 'No' : 'Not sure';
      return `| ${system.name} | ${system.scopeStatus} | ${system.disclosureBucket} | ${system.personalInfoKinds} | ${system.decisionKind} | ${effect} | ${refusal} |`;
    }),
    '',
    '## Open questions',
    ...(evaluated.flatMap((system) =>
      system.unresolvedQuestions.map((question) => `- ${system.name}: ${question}`),
    ).length > 0
      ? evaluated.flatMap((system) =>
          system.unresolvedQuestions.map((question) => `- ${system.name}: ${question}`),
        )
      : ['No open scope questions recorded.']),
    '',
    '---',
    'Prepared with the ADM Disclosure Checker. Confirm final legal wording with qualified Australian privacy counsel.',
  ];
  return `${lines.join('\n')}\n`;
}
