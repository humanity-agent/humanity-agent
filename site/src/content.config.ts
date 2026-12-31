import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Every entry is one Markdown file under /content at the repository root, so that anyone can
// read, correct or add an entry on GitHub without touching the site code.
const at = (dir: string) => glob({ pattern: "*.md", base: `../content/${dir}` });

export const collections = {
  glossary: defineCollection({
    loader: at("glossary"),
    schema: z.object({
      title: z.string(),
      group: z.string(),
      groupOrder: z.number(),
      order: z.number(),
      status: z.string().optional(),
      variants: z.string().optional(),
      // Kept in the data and not shown on the page: a source waiting for a published version.
      pending: z.string().optional(),
    }),
  }),
  events: defineCollection({
    loader: at("events"),
    schema: z.object({
      title: z.string(),
      date: z.string(),
      dateLabel: z.string(),
      end: z.string().optional(),
      kind: z.string(),
      who: z.string(),
    }),
  }),
  papers: defineCollection({
    loader: at("papers"),
    schema: z.object({
      title: z.string(),
      field: z.string(),
      year: z.number(),
      citation: z.string(),
      doi: z.string().optional(),
      read: z.string().optional(),
    }),
  }),
};
