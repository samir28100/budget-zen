import { catalog } from "@/lib/generator/data";
import { costPerServing } from "@/lib/generator/cost";
import { recipeDiet } from "@/lib/generator/filter";
import type { Family, Recipe } from "@/lib/generator/types";
import { formatQuantity } from "@/lib/format";

export const FAMILY_LABELS: Record<Family, string> = {
  pates: "Pâtes",
  "riz-cereales": "Riz et céréales",
  legumineuses: "Légumineuses",
  oeufs: "Œufs",
  soupe: "Soupes",
  "gratin-four": "Gratins et plats au four",
  volaille: "Volaille",
  viande: "Viande",
  poisson: "Poisson",
  "salade-complete": "Salades complètes",
  "galette-tarte": "Tartes et pizzas",
};

/** Nombre de portions affiché sur les pages recettes. */
export const RECIPE_SERVINGS = 4;

const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));

export function getRecipes(): Recipe[] {
  return [...catalog.recipes].sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export function getRecipe(slug: string): Recipe | undefined {
  return catalog.recipes.find((r) => r.id === slug);
}

export function recipeDetails(recipe: Recipe, servings = RECIPE_SERVINGS) {
  return {
    diet: recipeDiet(recipe, byId),
    costPerServing: costPerServing(recipe, byId),
    ingredients: recipe.ingredients.map((l) => {
      const ing = byId.get(l.id)!;
      const qty = l.qtyPerServing * servings;
      const amount =
        ing.unit === "piece" ? formatQuantity(qty, "piece") : formatQuantity(qty, ing.unit);
      return {
        id: l.id,
        name: ing.name,
        pantry: Boolean(ing.pantry),
        label:
          ing.unit === "piece"
            ? `${amount} × ${ing.name.toLowerCase()}`
            : `${amount} de ${ing.name.toLowerCase()}`,
        amount,
      };
    }),
  };
}
