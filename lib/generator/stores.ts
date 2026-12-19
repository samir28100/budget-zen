import type { Catalog, Ingredient, StoreType } from "./types";

/**
 * Type de magasin. Nos prix sont relevés dans une enseigne discount. Pour un supermarché
 * classique, on applique un écart moyen, sans jamais afficher de prix par enseigne nommée.
 *
 * Source de l'écart : relevé « Radin Malin » publié en novembre 2026 (84 produits identiques,
 * hors promotions, plus de 430 000 prix dans 248 drives, plus 4 passages en magasin pour les
 * enseignes sans drive), repris par Journal du Geek le 18 novembre 2026. Écart par rapport à
 * l'enseigne la moins chère :
 * - les deux enseignes discount : 0 % et +0,6 % (moyenne +0,3 %) ;
 * - les trois formats « supermarché » du relevé : +7,8 %, +8,8 % et +9,8 % (moyenne +8,8 %).
 * Écart moyen supermarché / discount : 1,088 / 1,003 ≈ +8,5 %.
 *
 * Limites, affichées sur le site : le panier de ce relevé contient 55 % de grandes marques,
 * le nôtre surtout des marques de distributeur, et l'écart varie d'un magasin à l'autre (jusqu'à
 * 15 % entre deux magasins d'une même enseigne selon ce relevé). C'est un ordre de grandeur.
 */
export const SUPERMARKET_GAP = 1.088 / 1.003 - 1;

export const STORE_LABELS: Record<StoreType, string> = {
  discount: "Discount",
  supermarche: "Supermarché classique",
};

export function storeFactor(store: StoreType | undefined): number {
  return store === "supermarche" ? 1 + SUPERMARKET_GAP : 1;
}

/** Ingrédient au prix du type de magasin choisi (arrondi au centime, comme une étiquette). */
export function pricedIngredient(ingredient: Ingredient, store: StoreType | undefined): Ingredient {
  const k = storeFactor(store);
  return k === 1
    ? ingredient
    : { ...ingredient, price: Math.round(ingredient.price * k * 100) / 100 };
}

const cache = new WeakMap<Catalog, Map<string, Catalog>>();

/** Le catalogue aux prix du type de magasin choisi. */
export function pricedCatalog(catalog: Catalog, store: StoreType | undefined): Catalog {
  if (storeFactor(store) === 1) return catalog;
  let byStore = cache.get(catalog);
  if (!byStore) cache.set(catalog, (byStore = new Map()));
  const key = store ?? "discount";
  let priced = byStore.get(key);
  if (!priced) {
    priced = {
      ...catalog,
      ingredients: catalog.ingredients.map((i) => pricedIngredient(i, store)),
    };
    byStore.set(key, priced);
  }
  return priced;
}
