import ingredientsJson from "@/data/ingredients.json";
import recipesJson from "@/data/recipes.json";
import type { Catalog, Ingredient, Recipe } from "./types";

/**
 * Catalogue par défaut. Il n'est pas revalidé à chaque chargement (ce serait du travail inutile
 * dans le navigateur) : c'est le test tests/generator/data.test.ts qui vérifie les JSON.
 */
export const catalog: Catalog = {
  ingredients: ingredientsJson as unknown as Ingredient[],
  recipes: recipesJson as unknown as Recipe[],
};

/** Mois du relevé de prix le plus récent, ex. « décembre 2026 ». */
export function latestPriceMonth(c: Catalog = catalog): string {
  const latest =
    c.ingredients
      .map((i) => i.priceDate)
      .sort()
      .at(-1) ?? "";
  const [y, m] = latest.split("-").map(Number);
  if (!y || !m) return "";
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
    new Date(Date.UTC(y, m - 1, 15)),
  );
}
