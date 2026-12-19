import type { Ingredient, Recipe } from "./types";

const EPSILON = 1e-9;

/** Rayons dont les restes se perdent vite : un paquet entamé ici, c'est du gaspillage possible. */
export const PERISHABLE = new Set([
  "fruits-legumes",
  "cremerie",
  "boucherie-volaille",
  "boulangerie",
]);

/** Légumes qui se gardent hors du frigo (cagette, placard) : pas comptés comme « frais à stocker ». */
const OUT_OF_FRIDGE = new Set([
  "pommes-de-terre",
  "patate-douce",
  "oignons",
  "ail",
  "courge",
  "citron",
]);

/**
 * Petit frigo, courses en 2 fois : quelle part d'un ingrédient acheter en milieu de semaine ?
 * - viande, poisson frais, crèmerie : toujours la part de jeudi à dimanche (produits fragiles,
 *   à ne pas garder une semaine) ;
 * - fruits, légumes et pain : seulement si ça ne coûte pas un paquet de plus (sinon on garde le
 *   paquet entamé) ;
 * - pommes de terre, oignons, ail… et tout le placard : en une fois, au début.
 */
export function secondTripShare(ingredient: Ingredient, needed: number, later: number): number {
  if (ingredient.pantry || later <= 0 || !PERISHABLE.has(ingredient.aisle)) return 0;
  if (OUT_OF_FRIDGE.has(ingredient.id)) return 0;
  const l = Math.min(needed, later);
  if (ingredient.aisle === "cremerie" || ingredient.aisle === "boucherie-volaille") return l;
  return packsFor(ingredient, needed - l) + packsFor(ingredient, l) > packsFor(ingredient, needed)
    ? 0
    : l;
}

/** Produit qui prend de la place au frigo. */
export function needsFridge(ingredient: Ingredient): boolean {
  if (ingredient.aisle === "cremerie" || ingredient.aisle === "boucherie-volaille") return true;
  return ingredient.aisle === "fruits-legumes" && !OUT_OF_FRIDGE.has(ingredient.id);
}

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
  /** Courses en 2 fois : besoins de produits frais du milieu de semaine (sinon absent). */
  secondTrip?: Map<string, number>;
  /** Nombre de paquets de produits frais à garder au frigo. */
  fridgePacks: number;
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
  dishes: { recipe: Recipe; servings: number; trip?: 0 | 1 }[],
  byId: Map<string, Ingredient>,
  stock: Stock = {},
  options: { twoTrips?: boolean } = {},
): Totals {
  const needs = new Map<string, number>();
  const second = new Map<string, number>();
  for (const { recipe, servings, trip } of dishes) {
    for (const line of recipe.ingredients) {
      const q = line.qtyPerServing * servings;
      needs.set(line.id, (needs.get(line.id) ?? 0) + q);
      if (options.twoTrips && trip === 1) second.set(line.id, (second.get(line.id) ?? 0) + q);
    }
  }
  return priceNeeds(needs, byId, stock, options.twoTrips ? second : undefined);
}

/**
 * Coût de besoins déjà cumulés. `secondTrip` (petit frigo) : la part des besoins achetée en
 * milieu de semaine ; seuls les produits frais sont achetés en 2 fois, chaque fois en paquets
 * entiers. Le reste (épicerie, surgelés) est acheté en une fois au début.
 */
export function priceNeeds(
  needs: Map<string, number>,
  byId: Map<string, Ingredient>,
  stock: Stock = {},
  secondTrip?: Map<string, number>,
): Totals {
  let groceries = 0;
  let pantry = 0;
  let waste = 0;
  let leftoverValue = 0;
  let fromHomeValue = 0;
  let fridgePacks = 0;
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
    const later = secondTrip ? secondTripShare(ing, needed, secondTrip.get(id) ?? 0) : 0;
    const packs = packsFor(ing, needed - later) + packsFor(ing, later);
    groceries += packs * ing.price;
    if (needsFridge(ing))
      fridgePacks +=
        later > 0 ? Math.max(packsFor(ing, needed - later), packsFor(ing, later)) : packs;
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
    ...(secondTrip ? { secondTrip } : {}),
    fridgePacks,
  };
}
