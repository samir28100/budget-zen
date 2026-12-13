import type { Ingredient, Recipe } from "./types";

const EPSILON = 1e-9;

/** Rayons dont les restes se perdent vite : un paquet entamé ici, c'est du gaspillage possible. */
const PERISHABLE = new Set(["fruits-legumes", "cremerie", "boucherie-volaille", "boulangerie"]);

export interface Totals {
  /** Quantité nécessaire par ingrédient, sur la semaine. */
  needs: Map<string, number>;
  groceries: number;
  pantry: number;
  total: number;
  /** Valeur des paquets entamés de produits frais. */
  waste: number;
  /** Valeur de tous les restes de paquets entamés. */
  leftoverValue: number;
}

export function packsFor(ingredient: Ingredient, needed: number): number {
  if (needed <= 0) return 0;
  return Math.ceil(needed / ingredient.pack.size - EPSILON);
}

/** Coût d'usage : prix au prorata de la quantité, sans arrondi au paquet. */
export function usageCost(ingredient: Ingredient, quantity: number): number {
  return (quantity / ingredient.pack.size) * ingredient.price;
}

export function costPerServing(recipe: Recipe, byId: Map<string, Ingredient>): number {
  return recipe.ingredients.reduce(
    (sum, l) => sum + usageCost(byId.get(l.id)!, l.qtyPerServing),
    0,
  );
}

/** Cumule les besoins de chaque plat (recette × portions) et calcule le coût au paquet entier. */
export function computeTotals(
  dishes: { recipe: Recipe; servings: number }[],
  byId: Map<string, Ingredient>,
): Totals {
  const needs = new Map<string, number>();
  for (const { recipe, servings } of dishes) {
    for (const line of recipe.ingredients) {
      needs.set(line.id, (needs.get(line.id) ?? 0) + line.qtyPerServing * servings);
    }
  }
  let groceries = 0;
  let pantry = 0;
  let waste = 0;
  let leftoverValue = 0;
  for (const [id, needed] of needs) {
    const ing = byId.get(id)!;
    if (ing.pantry) {
      pantry += usageCost(ing, needed);
      continue;
    }
    const packs = packsFor(ing, needed);
    groceries += packs * ing.price;
    const rest = ((packs * ing.pack.size - needed) / ing.pack.size) * ing.price;
    leftoverValue += rest;
    if (PERISHABLE.has(ing.aisle)) waste += rest;
  }
  return { needs, groceries, pantry, total: groceries + pantry, waste, leftoverValue };
}
