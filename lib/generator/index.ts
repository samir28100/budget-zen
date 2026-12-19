import { z } from "zod";
import { catalog as defaultCatalog } from "./data";
import { BUDGET_MAX, BUDGET_MIN, CHILD_PORTION } from "./constants";
import { costPerServing } from "./cost";
import { composeWeek, groupServings, groupSlots, weekSlots, type Plan } from "./compose";
import { allowedRecipes } from "./filter";
import { LEFTOVER_MAX_DAYS } from "@/lib/nutrition";
import { householdRecipe } from "./profiles";
import { pricedCatalog } from "./stores";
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
export { profileCounts, profileSummary, PROFILE_LABELS, householdRecipe } from "./profiles";
export { pricedCatalog, STORE_LABELS, SUPERMARKET_GAP } from "./stores";

export { BUDGET_MIN, BUDGET_MAX, CHILD_PORTION } from "./constants";
const CHEAPEST_SEED = 20261213;

export const DAY_LABELS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export const inputSchema = z
  .object({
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
    profiles: z
      .object({ big: z.number().int().min(0).max(6), sport: z.number().int().min(0).max(6) })
      .optional(),
    store: z.enum(["discount", "supermarche"]).optional(),
    smallFridge: z.boolean().optional(),
    noFreezer: z.boolean().optional(),
    fullWeek: z
      .object({
        breakfast: z.enum(["pain", "flocons", "cereales"]),
        coffee: z.boolean(),
        tea: z.boolean(),
        juice: z.boolean(),
        yogurtPot: z.boolean().optional(),
      })
      .optional(),
    childrenDays: z
      .number()
      .int()
      .min(1, "Choisis au moins un jour avec les enfants")
      .max(127)
      .optional(),
    seed: z.number().int().min(0).max(0xffffff),
  })
  .refine(
    (i) => !i.profiles || i.profiles.big + i.profiles.sport <= i.adults,
    "Plus de profils que d'adultes",
  );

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
  baseCatalog: Catalog = defaultCatalog,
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

  // Prix du type de magasin choisi (discount par défaut, nos relevés).
  const catalog = pricedCatalog(baseCatalog, input.store);
  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  const allowed = allowedRecipes(catalog, input);
  // Quantités adaptées aux profils des adultes (normal, gros appétit, sportif).
  const recipes = allowed.map((r) => householdRecipe(r, input, byId));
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
  // Petit frigo : jamais plus de 2 repas par session de cuisine.
  const batchSize = input.smallFridge ? 2 : slots.length >= 10 ? 3 : 2;
  const base = input.mode === "batch" ? [batchSize] : [1, 2];
  const perDishOptions = [...new Set(base.map((k) => Math.max(k, minPerDish)))];

  const attempts = perDishOptions
    .map((perDish) => ({ perDish, groups: groupSlots(slots, perDish) }))
    // Restes mangés dans les 3 jours (Santé publique France) : un plat cuisiné le jour J est
    // mangé au plus tard le jour J + 2.
    .filter(({ groups }) => groups.every((g) => g.at(-1)!.day - g[0].day < LEFTOVER_MAX_DAYS));
  if (attempts.length === 0) {
    return {
      ok: false,
      input,
      reason: "not-enough-recipes",
      explanation:
        "Avec ces contraintes, il faudrait garder des restes plus de 3 jours au frigo. Essaie d'enlever une contrainte.",
    };
  }

  for (const { groups } of attempts) {
    const plan = composeWeek({
      recipes,
      byId,
      groups,
      slotServings,
      budget: input.budget,
      seed: input.seed,
      objective: "balanced",
      smallFridge: input.smallFridge,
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
      smallFridge: input.smallFridge,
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
  // Midi avant soir dans chaque journée (un repas de fête peut être ajouté après coup).
  for (const day of days) {
    day.meals.sort((a, b) => Number(a.slot.meal === "dinner") - Number(b.slot.meal === "dinner"));
  }
  const { groups: shoppingList, pantry } = buildShoppingList(
    plan.totals.needs,
    byId,
    plan.totals.secondTrip,
  );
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
    needs: Object.fromEntries(plan.totals.needs),
    ...(plan.totals.secondTrip
      ? { secondTripNeeds: Object.fromEntries(plan.totals.secondTrip) }
      : {}),
    total,
    groceriesTotal: round2(plan.totals.groceries),
    pantryTotal: round2(plan.totals.pantry),
    leftoverValue: round2(plan.totals.leftoverValue),
    remaining: round2(input.budget - total),
  };
}
