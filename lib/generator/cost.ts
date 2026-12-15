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
  /** Quantités à acheter (besoins moins ce qu'on a déjà chez soi). */
  toBuy: Map<string, number>;
  /** Quantités prises dans ce qu'on a déjà chez soi. */
  fromHome: Map<string, number>;
  /** Valeur (au prorata) de ce qu'on utilise de chez soi. */
  fromHomeValue: number;
}

export interface Stock {
  /** Quantité déjà présente à la maison, par ingrédient. */
  owned?: Map<string, number>;
  /** true : huile, sel, épices… sont déjà dans les placards (comptés à 0 €). */
  pantryOwned?: boolean;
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
  stock: Stock = {},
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
  let fromHomeValue = 0;
  const toBuy = new Map<string, number>();
  const fromHome = new Map<string, number>();
  for (const [id, total] of needs) {
    const ing = byId.get(id)!;
    const covered =
      ing.pantry && stock.pantryOwned ? total : Math.min(total, stock.owned?.get(id) ?? 0);
    if (covered > 0) {
      fromHome.set(id, covered);
      fromHomeValue += usageCost(ing, covered);
    }
    const needed = total - covered;
    if (needed <= 0) continue;
    toBuy.set(id, needed);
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
  return {
    needs,
    groceries,
    pantry,
    total: groceries + pantry,
    waste,
    leftoverValue,
    toBuy,
    fromHome,
    fromHomeValue,
  };
}
