import type { MetadataRoute } from "next";
import { CATEGORIES, getArticles, getEpisodes } from "@/lib/content";
import { getRecipes } from "@/lib/recipes";
import { sampleMenus } from "@/lib/sample-menus";
import { budgetEnVraiEnConstruction, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, site.url).toString();
  const articles = getArticles();
  const episodes = budgetEnVraiEnConstruction ? [] : getEpisodes();
  const lastArticle = articles[0]?.date;

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/fin-de-mois"), changeFrequency: "monthly", priority: 0.9 },
    { url: url("/conseils"), lastModified: lastArticle, changeFrequency: "weekly", priority: 0.8 },
    ...Object.keys(CATEGORIES).map((c) => ({
      url: url(`/conseils/categorie/${c}`),
      priority: 0.5,
    })),
    ...articles.map((a) => ({
      url: url(`/conseils/${a.slug}`),
      lastModified: a.updated ?? a.date,
      priority: 0.7,
    })),
    ...(budgetEnVraiEnConstruction
      ? []
      : [{ url: url("/mon-budget-en-vrai"), lastModified: episodes[0]?.date, priority: 0.7 }]),
    ...episodes.map((e) => ({
      url: url(`/mon-budget-en-vrai/${e.slug}`),
      lastModified: e.updated ?? e.date,
      priority: 0.6,
    })),
    { url: url("/recettes"), priority: 0.6 },
    ...getRecipes().map((r) => ({ url: url(`/recettes/${r.id}`), priority: 0.5 })),
    { url: url("/menu-semaine"), changeFrequency: "monthly", priority: 0.8 },
    ...sampleMenus.map((m) => ({ url: url(`/menu-semaine/${m.slug}`), priority: 0.7 })),
    { url: url("/philosophie"), priority: 0.7 },
    { url: url("/portions"), priority: 0.4 },
    { url: url("/kit"), priority: 0.8 },
    { url: url("/checklist-gratuite"), priority: 0.7 },
    { url: url("/mentions-legales"), priority: 0.1 },
    { url: url("/confidentialite"), priority: 0.1 },
  ];
}
