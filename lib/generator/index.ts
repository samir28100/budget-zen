import { z } from "zod";
import { catalog as defaultCatalog } from "./data";
import { BUDGET_MAX, BUDGET_MIN, CHILD_PORTION } from "./constants";
import { costPerServing } from "./cost";
import { composeWeek, groupServings, groupSlots, weekSlots, type Plan } from "./compose";
import { allowedRecipes } from "./filter";
import { withBigAppetite } from "@/lib/nutrition";
import { buildShoppingList, round2 } from "./shopping-list";
import type {
  Catalog,
  DayMenu,
  GeneratorFailure,
  GeneratorInput,
  GeneratorResult,
  GeneratorSuccess,
  Ingredient,
  Slot,
} from "./types";

export * from "./types";
export { encodeInput, decodeInput } from "./code";
export { randomSeed } from "./random";
export { EXPRESS_MAX_MINUTES } from "./filter";

export { BUDGET_MIN, BUDGET_MAX, CHILD_PORTION } from "./constants";
const CHEAPEST_SEED = 20261213;

export const DAY_LABELS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export const inputSchema = z.object({
  budget: z.number().int().min(BUDGET_MIN).max(BUDGET_MAX),
  adults: z.number().int().min(1).max(6),
  children: z.number().int().min(0).max(6),
  meals: z
    .object({ lunch: z.boolean(), dinner: z.boolean() })
    .refine((m) => m.lunch || m.dinner, "Choisis au moins un repas"),
  constraints: z.object({
    vegetarian: z.boolean(),
    porkFree: z.boolean(),
    lactoseFree: z.boolean(),
    noOven: z.boolean().optional(),
  }),
  mode: z.enum(["express", "batch"]),
  bigAppetite: z.boolean().optional(),
  childrenDays: z
    .number()
    .int()
    .min(1, "Choisis au moins un jour avec les enfants")
    .max(127)
    .optional(),
  seed: z.number().int().min(0).max(0xffffff),
});

export const ALL_DAYS = 0b1111111;

export function servingsFor(input: Pick<GeneratorInput, "adults" | "children">): number {
  return round2(input.adults + CHILD_PORTION * input.children);
}

/** Les enfants sont-ils là ce jour-là ? (0 = lundi) */
export function childrenPresentOn(
  input: Pick<GeneratorInput, "children" | "childrenDays">,
  day: number,
) {
  if (input.children === 0) return false;
  return (((input.childrenDays ?? ALL_DAYS) >> day) & 1) === 1;
}

/** Portions d'un repas, selon la présence des enfants ce jour-là. */
export function servingsOnDay(input: GeneratorInput, day: number): number {
  return round2(
    input.adults + (childrenPresentOn(input, day) ? CHILD_PORTION * input.children : 0),
  );
}

/** Point d'entrée unique : compose une semaine sous le budget, ou explique pourquoi c'est impossible. */
export function generateWeek(
  input: GeneratorInput,
  catalog: Catalog = defaultCatalog,
): GeneratorResult {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      input,
      reason: "invalid-input",
      explanation: parsed.error.issues[0]?.message ?? "Paramètres invalides",
    };
  }

  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  const allowed = allowedRecipes(catalog, input);
  const recipes = input.bigAppetite ? allowed.map(withBigAppetite) : allowed;
  const slots = weekSlots(input.meals);
  const servingsPerMeal = servingsFor(input);
  const slotServings = (slot: Slot) => servingsOnDay(input, slot.day);

  if (recipes.length < 3) {
    return {
      ok: false,
      input,
      reason: "not-enough-recipes",
      explanation:
        "Avec ces contraintes, on n'a pas encore assez de recettes pour composer une semaine variée. Essaie d'enlever une contrainte ou de passer en mode batch cooking.",
    };
  }

  // Combien de repas couvre chaque plat cuisiné : 1 en express (puis 2 avec des restes si
  // le budget est serré), 2 ou 3 en batch cooking. Jamais plus de plats que de recettes.
  const minPerDish = Math.ceil(slots.length / recipes.length);
  const base = input.mode === "batch" ? [slots.length >= 10 ? 3 : 2] : [1, 2];
  const perDishOptions = [...new Set(base.map((k) => Math.max(k, minPerDish)))];

  const attempts = perDishOptions.map((perDish) => ({
    perDish,
    groups: groupSlots(slots, perDish),
  }));

  for (const { groups } of attempts) {
    const plan = composeWeek({
      recipes,
      byId,
      groups,
      slotServings,
      budget: input.budget,
      seed: input.seed,
      objective: "balanced",
    });
    if (plan.totals.total <= input.budget && isValidPlan(plan)) {
      return buildSuccess(input, plan, groups, servingsPerMeal, slotServings, byId);
    }
  }

  // Aucune semaine sous le budget : on cherche le prix plancher.
  let cheapest: { plan: Plan; groups: Slot[][] } | null = null;
  for (const { groups } of attempts) {
    const plan = composeWeek({
      recipes,
      byId,
      groups,
      slotServings,
      budget: input.budget,
      seed: CHEAPEST_SEED,
      objective: "cheapest",
    });
    if (isValidPlan(plan) && (!cheapest || plan.totals.total < cheapest.plan.totals.total)) {
      cheapest = { plan, groups };
    }
  }
  if (!cheapest) {
    return {
      ok: false,
      input,
      reason: "not-enough-recipes",
      explanation:
        "On n'a pas réussi à composer une semaine variée avec ces contraintes. Essaie d'en enlever une.",
    };
  }
  if (cheapest.plan.totals.total <= input.budget) {
    return buildSuccess(input, cheapest.plan, cheapest.groups, servingsPerMeal, slotServings, byId);
  }
  return impossible(input, cheapest.plan.totals.total, slots.length, servingsPerMeal);
}

function isValidPlan(plan: Plan): boolean {
  return new Set(plan.recipes.map((r) => r.id)).size === plan.recipes.length;
}

function impossible(
  input: GeneratorInput,
  cheapestTotal: number,
  mealCount: number,
  servings: number,
): GeneratorFailure {
  const minimumBudget = Math.ceil(cheapestTotal / 5) * 5;
  const partial = input.children > 0 && (input.childrenDays ?? ALL_DAYS) !== ALL_DAYS;
  const people =
    input.children > 0
      ? `${input.adults} adulte${input.adults > 1 ? "s" : ""} et ${input.children} enfant${input.children > 1 ? "s" : ""}`
      : `${input.adults} adulte${input.adults > 1 ? "s" : ""}`;
  const euros = (n: number) => `${Math.round(n)} €`;
  return {
    ok: false,
    input,
    reason: "budget-too-low",
    minimumBudget,
    explanation:
      `Pour ${people} (${partial ? "jusqu'à " : ""}${String(servings).replace(".", ",")} portions par repas) et ${mealCount} repas dans la semaine, ` +
      `le panier le moins cher qu'on sait composer avec nos recettes coûte environ ${euros(cheapestTotal)}, ` +
      `en achetant des paquets entiers. Avec ${euros(input.budget)}, on ne peut pas tenir sans sauter des repas. ` +
      `Le budget minimum réaliste est de ${euros(minimumBudget)}.`,
  };
}

export function buildSuccess(
  input: GeneratorInput,
  plan: Pick<Plan, "recipes" | "totals">,
  groups: Slot[][],
  servingsPerMeal: number,
  slotServings: (slot: Slot) => number,
  byId: Map<string, Ingredient>,
  /** Portions choisies à la main pour certains plats (sinon : la somme des repas couverts). */
  dishServings?: (number | undefined)[],
): GeneratorSuccess {
  const days: DayMenu[] = DAY_LABELS.map((label, day) => ({
    day,
    label,
    servings: servingsOnDay(input, day),
    childrenPresent: childrenPresentOn(input, day),
    meals: [],
  }));
  plan.recipes.forEach((recipe, i) => {
    const perServing = round2(costPerServing(recipe, byId));
    groups[i].forEach((slot, j) => {
      days[slot.day].meals.push({
        slot,
        recipeId: recipe.id,
        recipeName: recipe.name,
        family: recipe.family,
        minutes: recipe.minutes,
        isLeftover: j > 0,
        costPerServing: perServing,
      });
    });
  });
  const { groups: shoppingList, pantry } = buildShoppingList(plan.totals.needs, byId);
  const total = round2(plan.totals.total);
  return {
    ok: true,
    input,
    servingsPerMeal,
    partialChildren: input.children > 0 && (input.childrenDays ?? ALL_DAYS) !== ALL_DAYS,
    days,
    dishes: plan.recipes.map((r, i) => ({
      recipeId: r.id,
      recipeName: r.name,
      slots: groups[i],
      servings: round2(dishServings?.[i] ?? groupServings(groups[i], slotServings)),
    })),
    shoppingList,
    pantry,
    total,
    groceriesTotal: round2(plan.totals.groceries),
    pantryTotal: round2(plan.totals.pantry),
    leftoverValue: round2(plan.totals.leftoverValue),
    remaining: round2(input.budget - total),
  };
}
