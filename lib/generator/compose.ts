import { computeTotals, type Stock, type Totals } from "./cost";
import { createRandom, type Random } from "./random";
import type { Ingredient, MealType, Recipe, Slot } from "./types";

/** Les créneaux de la semaine (ou des `days` prochains jours), dans l'ordre chronologique. */
export function weekSlots(meals: { lunch: boolean; dinner: boolean }, days = 7): Slot[] {
  const slots: Slot[] = [];
  for (let day = 0; day < days; day++) {
    const types: MealType[] = [];
    if (meals.lunch) types.push("lunch");
    if (meals.dinner) types.push("dinner");
    for (const meal of types) slots.push({ day, meal });
  }
  return slots;
}

/**
 * Découpe les créneaux en plats : chaque plat est cuisiné une fois et couvre `perDish`
 * créneaux consécutifs (ex. dîner du lundi + déjeuner du mardi = restes prévus).
 */
export function groupSlots(slots: Slot[], perDish: number): Slot[][] {
  const dishCount = Math.ceil(slots.length / perDish);
  const groups: Slot[][] = [];
  let index = 0;
  for (let d = 0; d < dishCount; d++) {
    // Répartit équitablement : les premiers plats prennent le reste de la division.
    const size = Math.ceil((slots.length - index) / (dishCount - d));
    groups.push(slots.slice(index, index + size));
    index += size;
  }
  return groups;
}

export interface ComposeOptions {
  recipes: Recipe[];
  byId: Map<string, Ingredient>;
  groups: Slot[][];
  /** Portions à servir à chaque créneau (varie si les enfants ne sont pas là tous les jours). */
  slotServings: (slot: Slot) => number;
  budget: number;
  seed: number;
  /** "balanced" : sous le budget, varié, peu de gaspillage. "cheapest" : le moins cher possible. */
  objective: "balanced" | "cheapest";
  /** Ce qu'on a déjà à la maison (mode fin de mois). */
  stock?: Stock;
  /**
   * Petit frigo : produits frais achetés en 2 fois (début et milieu de semaine), et préférence
   * pour les semaines qui laissent moins de paquets frais à stocker.
   */
  smallFridge?: boolean;
}

/** Jour à partir duquel on mange les courses du milieu de semaine (jeudi). */
export const SECOND_TRIP_DAY = 3;

/** Courses du plat : 0 = début de semaine, 1 = milieu de semaine (le jour où il est cuisiné). */
export function tripOf(group: Slot[]): 0 | 1 {
  return group[0].day >= SECOND_TRIP_DAY ? 1 : 0;
}

export interface Plan {
  recipes: Recipe[];
  totals: Totals;
  score: number;
}

const RESTARTS = 6;
const ITERATIONS = 500;

export function composeWeek(opts: ComposeOptions): Plan {
  const { recipes, groups } = opts;
  const rng = createRandom(opts.seed);
  // Petite préférence aléatoire par recette : deux graines donnent deux semaines différentes.
  const taste = new Map(recipes.map((r) => [r.id, rng.next()]));
  const evaluate = (plan: Recipe[]) => scorePlan(plan, opts, taste);

  let best: Plan | null = null;
  for (let restart = 0; restart < RESTARTS; restart++) {
    let current = initialPlan(recipes, groups.length, rng);
    let currentScore = evaluate(current);
    let temperature = 2;
    for (let it = 0; it < ITERATIONS; it++) {
      const candidate = mutate(current, recipes, rng);
      const candidateScore = evaluate(candidate);
      const delta = candidateScore.score - currentScore.score;
      if (delta < 0 || rng.next() < Math.exp(-delta / temperature)) {
        current = candidate;
        currentScore = candidateScore;
        if (!best || currentScore.score < best.score) best = { recipes: current, ...currentScore };
      }
      temperature *= 0.99;
    }
    if (!best || currentScore.score < best.score) best = { recipes: current, ...currentScore };
  }
  return best!;
}

function initialPlan(recipes: Recipe[], size: number, rng: Random): Recipe[] {
  const pool = [...recipes];
  const plan: Recipe[] = [];
  for (let i = 0; i < size; i++) {
    if (pool.length === 0) pool.push(...recipes);
    plan.push(pool.splice(rng.int(pool.length), 1)[0]);
  }
  return plan;
}

function mutate(plan: Recipe[], recipes: Recipe[], rng: Random): Recipe[] {
  const next = [...plan];
  if (plan.length > 1 && rng.next() < 0.25) {
    const a = rng.int(plan.length);
    const b = rng.int(plan.length);
    [next[a], next[b]] = [next[b], next[a]];
  } else {
    const used = new Set(plan.map((r) => r.id));
    const unused = recipes.filter((r) => !used.has(r.id));
    next[rng.int(plan.length)] = rng.pick(unused.length > 0 ? unused : recipes);
  }
  return next;
}

export function scorePlan(
  plan: Recipe[],
  opts: Pick<
    ComposeOptions,
    "groups" | "slotServings" | "budget" | "objective" | "byId" | "stock" | "smallFridge"
  >,
  taste?: Map<string, number>,
): { totals: Totals; score: number } {
  const dishes = plan.map((recipe, i) => ({
    recipe,
    servings: groupServings(opts.groups[i], opts.slotServings),
    trip: tripOf(opts.groups[i]),
  }));
  const totals = computeTotals(dishes, opts.byId, opts.stock, { twoTrips: opts.smallFridge });

  // Variété : pas deux fois la même recette, pas deux plats de suite de la même famille,
  // et pas plus d'un quart de la semaine dans la même famille.
  let variety = 0;
  let duplicates = 0;
  const seen = new Set<string>();
  const families = new Map<string, number>();
  plan.forEach((r, i) => {
    if (seen.has(r.id)) duplicates++;
    seen.add(r.id);
    if (i > 0 && plan[i - 1].family === r.family) variety += 4;
    families.set(r.family, (families.get(r.family) ?? 0) + 1);
  });
  const maxPerFamily = Math.max(2, Math.ceil(plan.length / 4));
  for (const count of families.values()) {
    if (count > maxPerFamily) variety += 3 * (count - maxPerFamily);
  }

  if (opts.objective === "cheapest") {
    // On cherche le prix plancher, en gardant l'interdiction de répéter une recette.
    return { totals, score: totals.total + duplicates * 1000 + variety * 0.05 };
  }

  const overBudget = Math.max(0, totals.total - opts.budget);
  const tastePenalty = plan.reduce((s, r) => s + (taste?.get(r.id) ?? 0), 0);
  const score =
    (overBudget > 0 ? 1000 + overBudget * 100 : 0) +
    duplicates * 1000 +
    variety +
    totals.waste * 1.0 +
    totals.total * 0.15 +
    tastePenalty * 1.5 +
    // Petit frigo : chaque paquet frais à loger en plus compte comme 0,40 € de pénalité, ce qui
    // pousse vers les produits de placard (conserves, légumes secs, pâtes, riz).
    (opts.smallFridge ? totals.fridgePacks * 0.4 : 0);
  return { totals, score };
}

/** Portions totales d'un plat : la somme des portions de chaque repas qu'il couvre. */
export function groupServings(group: Slot[], slotServings: (slot: Slot) => number): number {
  return group.reduce((sum, slot) => sum + slotServings(slot), 0);
}
