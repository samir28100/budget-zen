import { catalog as defaultCatalog } from "./data";
import { computeTotals } from "./cost";
import { groupServings, tripOf } from "./compose";
import { allowedRecipes } from "./filter";
import { buildSuccess, servingsOnDay } from "./index";
import { householdRecipe } from "./profiles";
import { pricedCatalog } from "./stores";
import type { Catalog, GeneratorSuccess, MealType, Recipe, Slot } from "./types";

/**
 * Retouches d'une semaine déjà composée, sans tout régénérer : changer un seul plat, ajuster
 * les portions d'un plat. Les totaux, la liste de courses et les restes sont recalculés avec
 * exactement les mêmes règles que le générateur (paquets entiers, fond de placard au prorata).
 */

/**
 * Repas de fête petit budget (recettes marquées `festive` dans data/recipes.json) : jamais dans
 * une semaine normale, proposés seulement les jours de fête, pour un seul repas.
 */
export const FESTIVE_RECIPES = defaultCatalog.recipes.filter((r) => r.festive).map((r) => r.id);

export interface WeekEdits {
  /** Recette de chaque plat, dans l'ordre de `result.dishes`. */
  recipeIds: string[];
  /** Portions choisies à la main (undefined : celles du générateur). */
  servings: (number | undefined)[];
  /**
   * Repas couverts par chaque plat, quand un repas de fête a été sorti d'un plat cuisiné en
   * avance (undefined : ceux du générateur).
   */
  groups?: Slot[][];
}

function groupsOf(base: GeneratorSuccess, edits: WeekEdits): Slot[][] {
  return edits.groups ?? base.dishes.map((d) => d.slots);
}

const sameSlot = (a: Slot, b: Slot) => a.day === b.day && a.meal === b.meal;
const slotOrder = (s: Slot) => s.day * 2 + (s.meal === "dinner" ? 1 : 0);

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
  const groups = groupsOf(base, edits);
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

/** Le repas de fête de ce jour-là : celui demandé s'il est au menu, sinon l'autre. */
export function festiveSlot(result: GeneratorSuccess, day: number, prefer: MealType): Slot | null {
  const has = (meal: MealType) => result.days[day]?.meals.some((m) => m.slot.meal === meal);
  if (has(prefer)) return { day, meal: prefer };
  const other: MealType = prefer === "lunch" ? "dinner" : "lunch";
  return has(other) ? { day, meal: other } : null;
}

/** Ce qu'il faut pour annuler un repas de fête. */
export interface FestiveChange {
  slot: Slot;
  /** Le plat prévu à l'origine sur ce repas. */
  previousRecipeId: string;
  /** Un autre repas du plat d'origine, quand le repas de fête en a été sorti. */
  anchor?: Slot;
}

/**
 * Met une recette de fête sur ce seul repas. Si le plat prévu ne couvrait que ce repas, il est
 * remplacé ; s'il était cuisiné pour plusieurs repas (batch, restes), il garde les autres et
 * le repas de fête devient un plat à part, cuisiné le jour même.
 */
export function withFestive(
  base: GeneratorSuccess,
  edits: WeekEdits,
  slot: Slot,
  recipeId: string,
): { edits: WeekEdits; change: FestiveChange } {
  const groups = groupsOf(base, edits).map((g) => [...g]);
  const index = groups.findIndex((g) => g.some((s) => sameSlot(s, slot)));
  const previousRecipeId = edits.recipeIds[index];
  if (groups[index].length === 1) {
    const recipeIds = [...edits.recipeIds];
    recipeIds[index] = recipeId;
    return { edits: { ...edits, recipeIds }, change: { slot, previousRecipeId } };
  }
  groups[index] = groups[index].filter((s) => !sameSlot(s, slot));
  const servings = [...edits.servings];
  servings[index] = undefined; // moins de repas : les portions sont recalculées
  return {
    edits: {
      recipeIds: [...edits.recipeIds, recipeId],
      servings: [...servings, undefined],
      groups: [...groups, [slot]],
    },
    change: { slot, previousRecipeId, anchor: groups[index][0] },
  };
}

/** Annule un repas de fête : le plat prévu retrouve ce repas. */
export function withoutFestive(
  base: GeneratorSuccess,
  edits: WeekEdits,
  change: FestiveChange,
): WeekEdits {
  const groups = groupsOf(base, edits).map((g) => [...g]);
  const recipeIds = [...edits.recipeIds];
  const servings = [...edits.servings];
  const index = groups.findIndex((g) => g.some((s) => sameSlot(s, change.slot)));
  if (index < 0) return edits;
  const target = change.anchor
    ? groups.findIndex((g) => g.some((s) => sameSlot(s, change.anchor!)))
    : -1;
  if (target < 0 || target === index) {
    recipeIds[index] = change.previousRecipeId;
    return { ...edits, recipeIds };
  }
  groups[target] = [...groups[target], change.slot].sort((a, b) => slotOrder(a) - slotOrder(b));
  servings[target] = undefined;
  groups.splice(index, 1);
  recipeIds.splice(index, 1);
  servings.splice(index, 1);
  const original = base.dishes.map((d) => d.slots);
  const same = JSON.stringify(groups) === JSON.stringify(original);
  return { recipeIds, servings, ...(same ? {} : { groups }) };
}

export interface FestiveIdea {
  recipeId: string;
  /** Total de la semaine avec ce repas de fête. */
  total: number;
  /** Prix estimé d'une part. */
  costPerServing: number;
}

/**
 * Repas de fête possibles pour ce repas : mêmes contraintes que la semaine (végétarien, sans
 * four…), pas déjà au menu, et la semaine doit tenir dans le budget. Du moins cher au plus cher.
 */
export function festiveIdeas(
  base: GeneratorSuccess,
  edits: WeekEdits,
  slot: Slot,
  catalog: Catalog = defaultCatalog,
): FestiveIdea[] {
  const used = new Set(edits.recipeIds);
  return allowedRecipes(catalog, base.input, { festive: true })
    .filter((r) => !used.has(r.id))
    .map((r) => {
      const week = rebuildWeek(base, withFestive(base, edits, slot, r.id).edits, catalog);
      const meal = week.days[slot.day].meals.find((m) => sameSlot(m.slot, slot))!;
      return { recipeId: r.id, total: week.total, costPerServing: meal.costPerServing };
    })
    .filter((c) => c.total <= base.input.budget)
    .sort((a, b) => a.total - b.total || a.recipeId.localeCompare(b.recipeId));
}
