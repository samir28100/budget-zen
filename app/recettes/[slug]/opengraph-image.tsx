import { getRecipe, getRecipes, recipeDetails } from "@/lib/recipes";
import { ogContentType, ogSize, renderOg } from "@/lib/og";
import { formatEuros } from "@/lib/utils";

export const alt = "Recette Budget Zen";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return getRecipes().map((r) => ({ slug: r.id }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) return renderOg({ kicker: "Recette", title: "Budget Zen" });
  return renderOg({
    kicker: `Recette · ${r.minutes} min`,
    title: r.name,
    footer: `${formatEuros(recipeDetails(r).costPerServing)} la portion`,
  });
}
