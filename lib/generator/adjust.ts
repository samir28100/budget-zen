import { catalog as defaultCatalog } from "./data";
import { computeTotals } from "./cost";
import { groupServings, tripOf } from "./compose";
import { allowedRecipes } from "./filter";
import { buildSuccess, servingsOnDay } from "./index";
import { householdRecipe } from "./profiles";
import { pricedCatalog } from "./stores";
import type { Catalog, GeneratorSuccess, Recipe, Slot } from "./types";

/**
 * Retouches d'une semaine déjà composée, sans tout régénérer : changer un seul plat, ajuster
 * les portions d'un plat. Les totaux, la liste de courses et les restes sont recalculés avec
 * exactement les mêmes règles que le générateur (paquets entiers, fond de placard au prorata).
 */

/** Recettes « de fête petit budget », proposées les jours fériés et les jours de fête. */
export const FESTIVE_RECIPES = [
  "poulet-roti-pdt",
  "poulet-basquaise",
  "poulet-moutarde",
  "hachis-parmentier",
  "risotto-champignons",
  "colin-curry-coco",
  "gratin-dauphinois",
  "quiche-lorraine",
  "pizza-maison",
];

export interface WeekEdits {
  /** Recette de chaque plat, dans l'ordre de `result.dishes`. */
  recipeIds: string[];
  /** Portions choisies à la main (undefined : celles du générateur). */
  servings: (number | undefined)[];
}

export function editsOf(result: GeneratorSuccess): WeekEdits {
  return {
    recipeIds: result.dishes.map((d) => d.recipeId),
    servings: result.dishes.map(() => undefined),
  };
}

/** Recompose la semaine avec d'autres recettes ou d'autres portions, sur les mêmes créneaux. */
export function rebuildWeek(
  base: GeneratorSuccess,
  edits: WeekEdits,
  baseCatalog: Catalog = defaultCatalog,
): GeneratorSuccess {
  const catalog = pricedCatalog(baseCatalog, base.input.store);
  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  const recipesById = new Map(catalog.recipes.map((r) => [r.id, r]));
  const groups = base.dishes.map((d) => d.slots);
  const slotServings = (slot: Slot) => servingsOnDay(base.input, slot.day);
  // Mêmes profils (gros appétit, sportif) que generateWeek, sinon une semaine retouchée les perdrait.
  const recipes = edits.recipeIds
    .map((id) => recipesById.get(id)!)
    .map((r) => householdRecipe(r, base.input, byId));
  const servings = groups.map((g, i) => edits.servings[i] ?? groupServings(g, slotServings));
  const totals = computeTotals(
    recipes.map((recipe, i) => ({ recipe, servings: servings[i], trip: tripOf(groups[i]) })),
    byId,
    {},
    { twoTrips: base.input.smallFridge },
  );
  return buildSuccess(
    base.input,
    { recipes, totals },
    groups,
    base.servingsPerMeal,
    slotServings,
    byId,
    edits.servings,
  );
}

/**
 * Recettes qui peuvent remplacer le plat n° `index` : mêmes contraintes que la semaine, pas
 * déjà au menu, et la semaine doit tenir dans le budget. Les plats d'une autre famille que
 * leurs voisins passent en premier, puis ceux dont le prix est le plus proche.
 */
export function swapCandidates(
  base: GeneratorSuccess,
  edits: WeekEdits,
  index: number,
  options: { only?: string[] } = {},
  catalog: Catalog = defaultCatalog,
): string[] {
  const used = new Set(edits.recipeIds);
  const recipesById = new Map(catalog.recipes.map((r) => [r.id, r]));
  const neighbours = [edits.recipeIds[index - 1], edits.recipeIds[index + 1]]
    .filter(Boolean)
    .map((id) => recipesById.get(id!)!.family);
  const current = rebuildWeek(base, edits, catalog).total;
  const pool: Recipe[] = allowedRecipes(catalog, base.input).filter(
    (r) => !used.has(r.id) && (!options.only || options.only.includes(r.id)),
  );
  return pool
    .map((r) => {
      const ids = [...edits.recipeIds];
      ids[index] = r.id;
      const total = rebuildWeek(base, { ...edits, recipeIds: ids }, catalog).total;
      return { id: r.id, total, sameFamily: neighbours.includes(r.family) };
    })
    .filter((c) => c.total <= base.input.budget)
    .sort(
      (a, b) =>
        Number(a.sameFamily) - Number(b.sameFamily) ||
        Math.abs(a.total - current) - Math.abs(b.total - current) ||
        a.id.localeCompare(b.id),
    )
    .map((c) => c.id);
}

/** Change un seul plat. `attempt` fait tourner les propositions à chaque clic. */
export function swapDish(
  base: GeneratorSuccess,
  edits: WeekEdits,
  index: number,
  attempt = 0,
  catalog: Catalog = defaultCatalog,
): WeekEdits | null {
  const candidates = swapCandidates(base, edits, index, {}, catalog);
  if (candidates.length === 0) return null;
  const recipeIds = [...edits.recipeIds];
  recipeIds[index] = candidates[attempt % candidates.length];
  return { ...edits, recipeIds };
}

/** Le plat qui couvre ce jour-là (le dîner de préférence, sinon le déjeuner). */
export function dishIndexForDay(result: GeneratorSuccess, day: number): number {
  const find = (meal: string) =>
    result.dishes.findIndex((d) => d.slots.some((s) => s.day === day && s.meal === meal));
  const dinner = find("dinner");
  return dinner >= 0 ? dinner : find("lunch");
}

/** Meilleure idée de repas de fête petit budget pour ce plat, ou null si rien ne tient. */
export function festiveCandidate(
  base: GeneratorSuccess,
  edits: WeekEdits,
  index: number,
  catalog: Catalog = defaultCatalog,
): string | null {
  return swapCandidates(base, edits, index, { only: FESTIVE_RECIPES }, catalog)[0] ?? null;
}
