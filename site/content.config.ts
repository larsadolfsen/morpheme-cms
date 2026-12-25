import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { PAGE_TEMPLATES } from '../lib/page-template.mjs';

const status = {
  header: z.preprocess((value) => (value ? String(value) : undefined), z.string().optional()),
  status: z.enum(['draft', 'unlisted', 'scheduled']).optional(),
  publishAt: z.string().optional(),
};

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().optional().default(''),
    categories: z.array(z.string()).optional().default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageDecorative: z.boolean().optional(),
    ...status,
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    shareImage: z.string().optional(),
    shareTitle: z.string().optional(),
    shareDescription: z.string().optional(),
    keyword: z.string().optional(),
    keywords: z.string().optional(),
    canonical: z.string().optional(),
    noindex: z.boolean().optional().default(false),
    nofollow: z.boolean().optional().default(false),
    unlisted: z.boolean().optional().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    path: z
      .string()
      .regex(/^\/.*\/$/, 'path must start and end with /')
      .optional(),
    description: z.string().optional().default(''),
    categories: z.array(z.string()).optional().default([]),
    order: z.number().optional().default(0),
    ...status,
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    shareImage: z.string().optional(),
    shareTitle: z.string().optional(),
    shareDescription: z.string().optional(),
    keyword: z.string().optional(),
    keywords: z.string().optional(),
    canonical: z.string().optional(),
    noindex: z.boolean().optional().default(false),
    nofollow: z.boolean().optional().default(false),
    template: z.enum(PAGE_TEMPLATES as [string, ...string[]]).optional(),
    review: z.string().optional(),
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { blog, pages };
