export const topics = [
  ['fde', 'On-call Forward Deployed Engineering'],
  ['prototype-rescue', 'A$2,490 AI prototype rescue sprint'],
  ['assure', 'Axion Assure / A$990 launch-readiness pass'],
  ['tender-check', 'A$490 tender and grant claim check'],
  ['slopcheck', 'SlopCheck support or billing'],
  ['mergegate', 'MergeGate free audit'],
  ['ai-remediation', 'AI-built app remediation'],
  ['rescue', 'Engineering rescue'],
  ['second-opinion', 'A$490 second opinion'],
  ['discovery', 'A$9,900 platform discovery'],
  ['client', 'Scoped engineering project'],
  ['partnership', 'Venture collaboration'],
  ['nexus', 'Nexus enquiry'],
  ['munchrun', 'MunchRun enquiry'],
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
  return isValidTopic(value) ? value : 'general';
}

export function getTopicLabel(key: string): string {
  const normalized = normalizeTopic(key);
  return topics.find(([k]) => k === normalized)?.[1] ?? 'General enquiry';
}
