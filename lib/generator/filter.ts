import { isCompleteMeal } from "@/lib/nutrition";
import type { Catalog, GeneratorInput, Ingredient, Recipe } from "./types";

export const EXPRESS_MAX_MINUTES = 20;

/** Régimes d'une recette, déduits de ses ingrédients (jamais saisis à la main). */
export function recipeDiet(recipe: Recipe, byId: Map<string, Ingredient>) {
  const items = recipe.ingredients.map((l) => byId.get(l.id)!);
  return {
    vegetarian: items.every((i) => i.diet.vegetarian),
    porkFree: items.every((i) => i.diet.porkFree),
    lactoseFree: items.every((i) => i.diet.lactoseFree),
  };
}

export function allowedRecipes(
  catalog: Catalog,
  input: Pick<GeneratorInput, "constraints" | "mode" | "noFreezer">,
): Recipe[] {
  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  return catalog.recipes.filter((r) => {
    // Règle des repas : protéines, féculent ou légumes secs, et légumes, en portions adulte
    // conformes aux repères (voir lib/nutrition). Le test des données le vérifie aussi.
    if (!isCompleteMeal(r, byId)) return false;
    const diet = recipeDiet(r, byId);
    if (input.constraints.vegetarian && !diet.vegetarian) return false;
    if (input.constraints.porkFree && !diet.porkFree) return false;
    if (input.constraints.lactoseFree && !diet.lactoseFree) return false;
    if (input.constraints.noOven && r.oven) return false;
    // Pas de congélateur : pas de surgelés (un sachet entamé ne se garde pas) et rien à congeler.
    if (input.noFreezer && r.ingredients.some((l) => byId.get(l.id)!.aisle === "surgeles"))
      return false;
    if (input.mode === "express" && r.minutes > EXPRESS_MAX_MINUTES) return false;
    if (input.mode === "batch" && !r.batchFriendly) return false;
    return true;
  });
}
