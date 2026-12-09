import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    client: z.string(),
    year: z.string(),
    status: z.string(),
    role: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    order: z.number(),
    diagram: z.enum(['engage', 'signal']),
    disclosure: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

export const collections = { work };
