export const topics = [
  ['general', 'General enquiry'],
  ['deslop', 'Deslop (AI prototype to production)'],
  ['client', 'Client project'],
  ['second-opinion', 'A$490 second opinion'],
  ['discovery', 'A$9,900 platform discovery'],
  ['partnership', 'Venture partnership'],
  ['nexus', 'Nexus Mutual enquiry'],
  ['munchrun', 'MunchRun enquiry'],
  ['policy', 'Policy, privacy or complaint'],
] as const;

export type TopicKey = (typeof topics)[number][0];

export function isValidTopic(value: string): value is TopicKey {
  return topics.some(([key]) => key === value);
}

export function getTopicLabel(key: string): string {
  return topics.find(([k]) => k === key)?.[1] ?? topics[0][1];
}
