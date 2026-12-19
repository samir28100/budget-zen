import { withBigAppetite, withSport } from "@/lib/nutrition";
import { CHILD_PORTION } from "./constants";
import { profileCounts } from "./profile-counts";
import type { GeneratorInput, Ingredient, Recipe } from "./types";

export * from "./profile-counts";

/** Part de l'enfant dans la semaine (0,6 portion, seulement les jours où il est là). */
function childWeight(input: GeneratorInput) {
  if (input.children === 0) return 0;
  const days = input.childrenDays ?? 0b1111111;
  let present = 0;
  for (let d = 0; d < 7; d++) if ((days >> d) & 1) present++;
  return CHILD_PORTION * input.children * (present / 7);
}

/**
 * La recette telle qu'elle est cuisinée pour ce foyer : chaque ligne est la moyenne, pondérée
 * par les portions de la semaine, des quantités de chaque profil (enfants : portion normale).
 * Le nombre de portions ne change pas ; seule la quantité par portion s'adapte.
 * Ex. 1 sportif + 1 normal : chaque ligne vaut (sportif + normal) / 2.
 */
export function householdRecipe(
  recipe: Recipe,
  input: GeneratorInput,
  byId: Map<string, Ingredient>,
): Recipe {
  const c = profileCounts(input);
  if (c.big === 0 && c.sport === 0) return recipe;
  const weights: [Recipe, number][] = [
    [recipe, c.normal + childWeight(input)],
    [withBigAppetite(recipe), c.big],
    [withSport(recipe, byId, { lactoseFree: input.constraints.lactoseFree }), c.sport],
  ];
  const total = weights.reduce((s, [, w]) => s + w, 0);
  const ids: string[] = [];
  const qty = new Map<string, number>();
  for (const [r, w] of weights) {
    if (w === 0) continue;
    for (const line of r.ingredients) {
      if (!qty.has(line.id)) ids.push(line.id);
      qty.set(line.id, (qty.get(line.id) ?? 0) + (line.qtyPerServing * w) / total);
    }
  }
  return { ...recipe, ingredients: ids.map((id) => ({ id, qtyPerServing: qty.get(id)! })) };
}
