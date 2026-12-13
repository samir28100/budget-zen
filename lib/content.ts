import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

export const CATEGORIES = {
  budget: "Budget",
  alimentation: "Alimentation",
  epargne: "Épargne",
} as const;
export type Category = keyof typeof CATEGORIES;

/** YAML transforme 2026-12-13 en objet Date : on le ramène au format texte AAAA-MM-JJ. */
const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.iso.date(),
);

const baseSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20).max(200),
  date: isoDate,
  updated: isoDate.optional(),
  draft: z.boolean().default(false),
});

const articleSchema = baseSchema.extend({
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
});

const episodeSchema = baseSchema.extend({
  episode: z.number().int().positive(),
  month: z.string().min(3), // ex. « décembre 2026 »
});

export type Article = z.infer<typeof articleSchema> & Entry;
export type Episode = z.infer<typeof episodeSchema> & Entry;

interface Entry {
  slug: string;
  body: string;
  readingMinutes: number;
}

const ROOT = path.join(process.cwd(), "content");

function readCollection<S extends z.ZodTypeAny>(dir: string, schema: S) {
  const folder = path.join(ROOT, dir);
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(folder, file), "utf8");
      const { data, content } = matter(raw);
      const parsed = schema.safeParse(data);
      if (!parsed.success) {
        throw new Error(
          `Frontmatter invalide dans content/${dir}/${file} : ${parsed.error.message}`,
        );
      }
      const words = content.split(/\s+/).filter(Boolean).length;
      return {
        ...(parsed.data as z.infer<typeof baseSchema>),
        slug: file.replace(/\.mdx$/, ""),
        body: content,
        readingMinutes: Math.max(1, Math.round(words / 200)),
      };
    })
    .filter((e) => process.env.NODE_ENV !== "production" || !e.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticles(category?: Category): Article[] {
  const all = readCollection("conseils", articleSchema) as Article[];
  return category ? all.filter((a) => a.category === category) : all;
}

export function getArticle(slug: string): Article | undefined {
  return getArticles().find((a) => a.slug === slug);
}

export function getEpisodes(): Episode[] {
  return readCollection("mon-budget-en-vrai", episodeSchema) as Episode[];
}

export function getEpisode(slug: string): Episode | undefined {
  return getEpisodes().find((e) => e.slug === slug);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T12:00:00Z`));
}
