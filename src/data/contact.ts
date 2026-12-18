export const topics = [
  ['fde', 'On-call software engineering partnership'],
  ['prototype-rescue', 'AI prototype rescue sprint (A$2,490 ex GST)'],
  ['assure', 'Launch-Readiness Pass (A$990 ex GST)'],
  ['tender-check', 'Tender and grant claim check (A$490 ex GST)'],
  ['slopcheck', 'SlopCheck code audit support or billing'],
  ['quarantinecheck', 'QuarantineCheck support'],
  ['bundlebound', 'Bundlebound CI implementation and support'],
  ['mergegate', 'MergeGate GitHub check audit'],
  ['ai-remediation', 'Fixing or hardening an AI-built app'],
  ['rescue', 'Software rescue or stabilisation'],
  ['quote-review', 'Quote review (A$390 ex GST)'],
  ['second-opinion', 'Engineering second opinion (A$690 ex GST)'],
  ['discovery', 'Platform discovery (A$4,900 ex GST)'],
  ['client', 'Scoped engineering project or local website'],
  ['partnership', 'Venture collaboration'],
  ['nexus', 'Nexus enquiry'],
  ['policy', 'Policy, privacy or complaint'],
  ['general', 'General enquiry'],
] as const;

export type TopicKey = (typeof topics)[number][0];

export function isValidTopic(value: string): value is TopicKey {
  return topics.some(([key]) => key === value);
}

export function normalizeTopic(value: string | null | undefined): TopicKey {
  if (!value) return 'general';
  if (value === 'deslop') return 'slopcheck';
  if (value === 'munchrun') return 'general';
  return isValidTopic(value) ? value : 'general';
}

export function getTopicLabel(key: string): string {
  const normalized = normalizeTopic(key);
  return topics.find(([k]) => k === normalized)?.[1] ?? 'General enquiry';
}

// Named fixed-fee offers need an enquiry, not a new-project questionnaire.
const directEnquiryTopics = new Set([
  'assure',
  'quote-review',
  'second-opinion',
  'tender-check',
  'policy',
  'slopcheck',
  'quarantinecheck',
  'bundlebound',
]);

export function opensDirectEnquiry(topic: string | null, mode: string | null): boolean {
  return mode === 'direct' || (topic !== null && directEnquiryTopics.has(topic));
}
