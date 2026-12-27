import { glob } from "astro/loaders";
import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import { readmeLoader } from "./lib/loaders/readmes";

// Blog posts: src/content/blog/<slug>.md -> /blog/<slug>
const blogCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/blog" }),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    image: z.string().optional(),
    tags: z.array(z.string()).default(() => []),
    // file name of a project in src/content/projects, without .md
    project: reference("projects").optional(),
    draft: z.boolean().optional(),
  }),
});

// Standalone pages: src/content/pages/<slug>.md -> /<slug>
const pagesCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/pages" }),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string(),
    image: z.string().optional(),
    draft: z.boolean(),
  }),
});

// Projects: src/content/projects/<slug>.md -> /projects/<slug>
const projectsCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default(() => []),
    repo: z.url().optional(),
    // show the README of a GitHub `repo` below the text in this file
    readme: z.boolean().default(true),
    demo: z.url().optional(),
    image: z.string().optional(),
    // projects are listed by last update. Only needed without a public GitHub
    // `repo`, as the date of its last commit is used otherwise
    updated: z.coerce.date().optional(),
    draft: z.boolean().optional(),
  }),
});

// READMEs copied from GitHub at build time, with the same id as their project
const readmesCollection = defineCollection({
  loader: readmeLoader(),
  schema: z.object({ repo: z.string() }),
});

export const collections = {
  blog: blogCollection,
  pages: pagesCollection,
  projects: projectsCollection,
  readmes: readmesCollection,
};
