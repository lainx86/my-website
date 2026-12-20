import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const entry = z.object({
  title: z.string(),
  summary: z.string(),
  sample: z.boolean(),
});

export const collections = {
  work: defineCollection({
    loader: glob({ base: './src/content/work', pattern: '*.md' }),
    schema: entry.extend({
      order: z.number(),
      selected: z.boolean().default(true),
      year: z.number(),
      category: z.string(),
      role: z.string(),
      tools: z.string(),
      image: z.string(),
      repo: z.url().optional(),
      demo: z.string().optional(),
      docs: z.string().optional(),
      alt: z.string(),
    }),
  }),
  journal: defineCollection({
    loader: glob({ base: './src/content/journal', pattern: '*.md' }),
    schema: entry.extend({
      published: z.coerce.date(),
      category: z.string(),
    }),
  }),
};
