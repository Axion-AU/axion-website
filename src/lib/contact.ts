import { z } from 'zod';

export const topics = [
  ['general', 'General enquiry'],
  ['client', 'Client project'],
  ['second-opinion', 'A$490 second opinion'],
  ['discovery', 'A$9,900 platform discovery'],
  ['partnership', 'Venture partnership'],
  ['nexus', 'Nexus Mutual enquiry'],
  ['munchrun', 'MunchRun enquiry'],
  ['policy', 'Policy, privacy or complaint'],
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  topic: z.string().refine(topic => topics.some(([key]) => key === topic), 'Choose an enquiry topic.').default('general'),
  message: z.string().trim().min(10, 'Enter a message of at least 10 characters.').max(5000),
});

export type ContactValues = z.output<typeof contactSchema>;
