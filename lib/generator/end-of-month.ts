import { isCompleteMeal } from "@/lib/nutrition";
import { z } from "zod";
import { catalog as defaultCatalog } from "./data";
import { CHILD_PORTION } from "./constants";
import { EOM_DAYS_MAX, EOM_MONEY_MAX } from "./end-of-month-config";
import { composeWeek, groupServings, groupSlots, weekSlots, type Plan } from "./compose";
import { costPerServing, type Stock } from "./cost";
import { recipeDiet } from "./filter";
import { buildShoppingList, round2 } from "./shopping-list";
import type {
  Catalog,
  CookedDish,
  Ingredient,
  MealEntry,
  Recipe,
  ShoppingGroup,
  ShoppingLine,
  Slot,
} from "./types";

/**
 * Mode « Fin de mois » : il reste X € et N jours avant la paie.
 * On compose les repas jusqu'à la paie en partant de ce qu'il y a déjà à la maison
 * (compté à 0 €), et on ne fait acheter que ce qui manque.
 */

export { EOM_DAYS_MAX, EOM_MONEY_MAX, HOME_ITEMS } from "./end-of-month-config";

export const endOfMonthSchema = z.object({
  /** Ce qu'il reste sur le compte. */
  money: z.number().int().min(0).max(EOM_MONEY_MAX),
  /** Dont déjà réservé pour autre chose que la nourriture (transport, factures…). */
  reserve: z.number().int().min(0).max(EOM_MONEY_MAX),
  days: z.number().int().min(1).max(EOM_DAYS_MAX),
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
  /** Ingrédients déjà à la maison (au moins un paquet). */
  owned: z.array(z.string()).max(80),
  /** Huile, sel, épices, bouillon déjà dans les placards. */
  pantryOwned: z.boolean(),
  seed: z.number().int().min(0).max(0xffffff),
});

export type EndOfMonthInput = z.infer<typeof endOfMonthSchema>;

export interface EomDay {
  /** 0 = aujourd'hui. */
  day: number;
  meals: MealEntry[];
}

export interface EndOfMonthSuccess {
  ok: true;
  input: EndOfMonthInput;
  servingsPerMeal: number;
  /** Ce qu'on peut dépenser en nourriture : argent restant moins la réserve. */
  foodBudget: number;
  days: EomDay[];
  dishes: CookedDish[];
  /** Ce qu'il faut acheter, par rayon. */
  shoppingList: ShoppingGroup[];
  /** Fond de placard utilisé (à 0 € si on l'a déjà). */
  pantry: ShoppingLine[];
  /** Ce qu'on utilise de ce qu'on a déjà à la maison. */
  fromHome: { ingredientId: string; name: string; unit: Ingredient["unit"]; used: number }[];
  /** Valeur de ce qu'on mange en puisant dans ses placards. */
  fromHomeValue: number;
  groceriesTotal: number;
  pantryTotal: number;
  /** À dépenser en courses d'ici la paie. */
  total: number;
  /** Ce qui reste sur le compte le jour de la paie (réserve comprise). */
  leftAtPayday: number;
  /** Ce qui reste en plus de la réserve : le coussin pour les imprévus. */
  cushion: number;
  costPerMeal: number;
  leftoverValue: number;
}

export interface EndOfMonthFailure {
  ok: false;
  input: EndOfMonthInput;
  reason: "invalid-input" | "no-food-budget" | "budget-too-low" | "not-enough-recipes";
  explanation: string;
  /** Somme minimale à garder pour la nourriture, arrondie aux 5 € supérieurs. */
  minimumFood?: number;
}

export type EndOfMonthResult = EndOfMonthSuccess | EndOfMonthFailure;

const CHEAPEST_SEED = 20261215;

function eomRecipes(catalog: Catalog, input: EndOfMonthInput): Recipe[] {
  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  return catalog.recipes.filter((r) => {
    // Les repas de fête ne sont proposés que dans le menu de la semaine, les jours de fête.
    if (r.festive) return false;
    if (!isCompleteMeal(r, byId)) return false;
    const diet = recipeDiet(r, byId);
    if (input.constraints.vegetarian && !diet.vegetarian) return false;
    if (input.constraints.porkFree && !diet.porkFree) return false;
    if (input.constraints.lactoseFree && !diet.lactoseFree) return false;
    if (input.constraints.noOven && r.oven) return false;
    return true;
  });
}

const euros = (n: number) => `${Math.round(n)} €`;

export function planUntilPayday(
  input: EndOfMonthInput,
  catalog: Catalog = defaultCatalog,
): EndOfMonthResult {
  const parsed = endOfMonthSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      input,
      reason: "invalid-input",
      explanation: parsed.error.issues[0]?.message ?? "Paramètres invalides",
    };
  }

  const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
  const owned = new Map<string, number>();
  for (const id of input.owned) {
    const ing = byId.get(id);
    if (ing) owned.set(id, ing.pack.size);
  }
  const stock: Stock = { owned, pantryOwned: input.pantryOwned };
  const foodBudget = Math.max(0, input.money - input.reserve);

  const recipes = eomRecipes(catalog, input);
  const slots = weekSlots(input.meals, input.days);
  const servingsPerMeal = round2(input.adults + CHILD_PORTION * input.children);
  const slotServings = () => servingsPerMeal;

  if (recipes.length < 3) {
    return {
      ok: false,
      input,
      reason: "not-enough-recipes",
      explanation:
        "Avec ces contraintes, on n'a pas encore assez de recettes. Essaie d'enlever une contrainte.",
    };
  }

  // Cuisiner une fois, manger deux fois : chaque plat couvre au moins 2 repas (3 si besoin).
  const minPerDish = Math.ceil(slots.length / recipes.length);
  const perDishOptions = [
    ...new Set([2, 3].map((k) => Math.min(slots.length, Math.max(k, minPerDish)))),
  ];
  const attempts = perDishOptions.map((perDish) => groupSlots(slots, perDish));

  const compose = (groups: Slot[][], objective: "balanced" | "cheapest", seed: number) =>
    composeWeek({
      recipes,
      byId,
      groups,
      slotServings,
      budget: foodBudget,
      seed,
      objective,
      stock,
    });

  if (foodBudget > 0) {
    for (const groups of attempts) {
      const plan = compose(groups, "balanced", input.seed);
      if (plan.totals.total <= foodBudget && isValidPlan(plan)) {
        return success(input, plan, groups, servingsPerMeal, foodBudget, byId);
      }
    }
  }

  let cheapest: { plan: Plan; groups: Slot[][] } | null = null;
  for (const groups of attempts) {
    const plan = compose(groups, "cheapest", CHEAPEST_SEED);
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
        "On n'a pas réussi à composer assez de repas variés avec ces contraintes. Essaie d'en enlever une.",
    };
  }
  if (cheapest.plan.totals.total <= foodBudget) {
    return success(input, cheapest.plan, cheapest.groups, servingsPerMeal, foodBudget, byId);
  }

  const minimumFood = Math.max(5, Math.ceil(cheapest.plan.totals.total / 5) * 5);
  const mealCount = slots.length;
  if (foodBudget <= 0) {
    return {
      ok: false,
      input,
      reason: "no-food-budget",
      minimumFood,
      explanation:
        input.money === 0
          ? `Il ne te reste rien pour la nourriture d'ici la paie. Avec ce que tu as coché, les ${mealCount} repas à prévoir demandent environ ${euros(cheapest.plan.totals.total)} de courses.`
          : `Une fois mis de côté ce qui est déjà prévu (${euros(input.reserve)}), il ne reste rien pour la nourriture. Les ${mealCount} repas à prévoir demandent environ ${euros(cheapest.plan.totals.total)} de courses avec ce que tu as coché.`,
    };
  }
  return {
    ok: false,
    input,
    reason: "budget-too-low",
    minimumFood,
    explanation:
      `Pour ${mealCount} repas d'ici la paie, même en partant de tes placards, le panier le moins cher qu'on sait composer coûte environ ${euros(cheapest.plan.totals.total)}. ` +
      `Il te manque environ ${euros(cheapest.plan.totals.total - foodBudget)} pour tenir sans sauter de repas.`,
  };
}

function isValidPlan(plan: Plan): boolean {
  return new Set(plan.recipes.map((r) => r.id)).size === plan.recipes.length;
}

function success(
  input: EndOfMonthInput,
  plan: Plan,
  groups: Slot[][],
  servingsPerMeal: number,
  foodBudget: number,
  byId: Map<string, Ingredient>,
): EndOfMonthSuccess {
  const days: EomDay[] = Array.from({ length: input.days }, (_, day) => ({ day, meals: [] }));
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

  const { totals } = plan;
  const { groups: shoppingList } = buildShoppingList(totals.toBuy, byId);
  // Fond de placard : toutes les quantités utilisées, au prorata (0 € si déjà présent).
  const pantryNeeds = new Map([...totals.needs].filter(([id]) => byId.get(id)!.pantry));
  const pantry = buildShoppingList(pantryNeeds, byId).pantry.map((l) =>
    input.pantryOwned ? { ...l, cost: 0 } : l,
  );
  const fromHome = [...totals.fromHome]
    .filter(([id]) => !byId.get(id)!.pantry)
    .map(([id, used]) => {
      const ing = byId.get(id)!;
      return { ingredientId: id, name: ing.name, unit: ing.unit, used: Math.round(used * 10) / 10 };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  const total = round2(totals.total);
  const mealCount = groups.reduce((n, g) => n + g.length, 0);
  return {
    ok: true,
    input,
    servingsPerMeal,
    foodBudget,
    days,
    dishes: plan.recipes.map((r, i) => ({
      recipeId: r.id,
      recipeName: r.name,
      slots: groups[i],
      servings: round2(groupServings(groups[i], () => servingsPerMeal)),
    })),
    shoppingList,
    pantry,
    fromHome,
    fromHomeValue: round2(totals.fromHomeValue),
    groceriesTotal: round2(totals.groceries),
    pantryTotal: round2(totals.pantry),
    total,
    leftAtPayday: round2(input.money - total),
    cushion: round2(foodBudget - total),
    costPerMeal: round2(total / mealCount),
    leftoverValue: round2(totals.leftoverValue),
  };
}
