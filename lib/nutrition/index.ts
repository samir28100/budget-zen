import nutritionJson from "@/data/nutrition.json";
import type { Ingredient, Recipe } from "@/lib/generator/types";
import {
  BIG_APPETITE_FACTOR,
  BONE_IN_POULTRY_PORTION_G,
  EGGS_PER_PORTION,
  LEGUMES_COOKED_PORTION_G,
  MEAT_FISH_PORTION_G,
  STARCH_COOKED_PORTION_G,
  TOLERANCE,
  VEGETABLES_PORTION_G,
} from "./references";

export * from "./references";

export type FoodGroup =
  | "feculent"
  | "feculent-pain"
  | "legumineuse"
  | "legume"
  | "vpo"
  | "vpo-os"
  | "oeuf"
  | "laitage"
  | "autre";

export interface NutritionEntry {
  group: FoodGroup;
  ciqual?: { code: string; name: string; group: string };
  per100g?: { kcal: number; protein: number; fiber: number };
  /** Poids cuit / poids cru, d'après Ciqual (rapport des énergies cru et cuit). */
  cookedYield?: number;
  gramsPerPiece?: number;
  gramsPerPieceSource?: string;
  missing?: string;
}

interface NutritionData {
  source: string;
  cookedPasta: { code: string; name: string; kcal: number };
  referenceFish: { code: string; name: string; protein: number };
  ingredients: Record<string, NutritionEntry>;
}

export const nutrition = nutritionJson as unknown as NutritionData;

/** Féculents et légumes secs : ce que « gros appétit » augmente. */
const APPETITE_GROUPS = new Set<FoodGroup>(["feculent", "feculent-pain", "legumineuse"]);

export interface MealProfile {
  /** Portions de référence de protéines (viande, poisson, œufs, légumes secs, laitages). */
  proteinPortions: number;
  /** Portions de référence de féculents, légumes secs compris. */
  starchPortions: number;
  /** Légumes, en grammes crus. */
  vegetablesG: number;
  energyKcal: number;
  proteinG: number;
  fiberG: number;
  /** Ingrédients non comptés faute de donnée (poids d'une pièce, aliment absent de Ciqual). */
  uncounted: string[];
}

/** Poids en grammes d'une quantité de recette, ou null si on ne le connaît pas. */
function gramsOf(ingredient: Ingredient, entry: NutritionEntry, qty: number): number | null {
  if (ingredient.unit === "piece") return entry.gramsPerPiece ? qty * entry.gramsPerPiece : null;
  // Pour les liquides (lait, huile…), 1 ml est compté 1 g : approximation, sans effet sur les
  // groupes d'aliments, seulement sur l'énergie.
  return qty;
}

/** Composition d'une portion adulte de la recette. */
export function mealProfile(recipe: Recipe, byId: Map<string, Ingredient>): MealProfile {
  const p: MealProfile = {
    proteinPortions: 0,
    starchPortions: 0,
    vegetablesG: 0,
    energyKcal: 0,
    proteinG: 0,
    fiberG: 0,
    uncounted: [],
  };
  let dairyProtein = 0;
  for (const line of recipe.ingredients) {
    const ingredient = byId.get(line.id);
    const entry = nutrition.ingredients[line.id];
    if (!ingredient || !entry) throw new Error(`Donnée nutritionnelle manquante : ${line.id}`);
    const grams = gramsOf(ingredient, entry, line.qtyPerServing);
    if (grams === null || !entry.per100g) {
      p.uncounted.push(line.id);
      continue;
    }
    const { kcal, protein, fiber } = entry.per100g;
    p.energyKcal += (grams * kcal) / 100;
    p.proteinG += (grams * protein) / 100;
    p.fiberG += (grams * fiber) / 100;
    const cooked = grams * (entry.cookedYield ?? 1);
    switch (entry.group) {
      case "vpo":
        p.proteinPortions += grams / MEAT_FISH_PORTION_G;
        break;
      case "vpo-os":
        p.proteinPortions += grams / BONE_IN_POULTRY_PORTION_G;
        break;
      case "oeuf":
        p.proteinPortions += line.qtyPerServing / EGGS_PER_PORTION;
        break;
      case "laitage":
        dairyProtein += (grams * protein) / 100;
        break;
      case "legumineuse":
        p.proteinPortions += cooked / LEGUMES_COOKED_PORTION_G;
        p.starchPortions += cooked / LEGUMES_COOKED_PORTION_G;
        break;
      case "feculent":
        p.starchPortions += cooked / STARCH_COOKED_PORTION_G;
        break;
      case "feculent-pain":
        // Pain, tortillas, pâtes à tarte : pas de poids « cuit » comparable. On compte
        // l'énergie qu'ils apportent, rapportée à celle de 200 g de pâtes cuites.
        p.starchPortions += (grams * kcal) / nutrition.cookedPasta.kcal / STARCH_COOKED_PORTION_G;
        break;
      case "legume":
        p.vegetablesG += grams;
        break;
    }
  }
  // Laitages : comptés pour leurs protéines, rapportées à la portion PNNS la moins riche du
  // catalogue (100 g de colin).
  p.proteinPortions += dairyProtein / nutrition.referenceFish.protein;
  return p;
}

export type MissingGroup = "proteines" | "feculents" | "legumes";

/** Les groupes pour lesquels la portion est trop légère (vide si le repas est complet). */
export function missingGroups(profile: MealProfile): MissingGroup[] {
  const missing: MissingGroup[] = [];
  if (profile.proteinPortions < TOLERANCE) missing.push("proteines");
  if (profile.starchPortions < TOLERANCE) missing.push("feculents");
  if (profile.vegetablesG < TOLERANCE * VEGETABLES_PORTION_G) missing.push("legumes");
  return missing;
}

/** Règle des repas : une source de protéines, un féculent ou des légumes secs, et des légumes. */
export function isCompleteMeal(recipe: Recipe, byId: Map<string, Ingredient>): boolean {
  return missingGroups(mealProfile(recipe, byId)).length === 0;
}

/** Recette « gros appétit » : féculents et légumes secs ×1,25, le reste ne bouge pas. */
export function withBigAppetite(recipe: Recipe): Recipe {
  return {
    ...recipe,
    ingredients: recipe.ingredients.map((line) =>
      APPETITE_GROUPS.has(nutrition.ingredients[line.id]?.group)
        ? { ...line, qtyPerServing: line.qtyPerServing * BIG_APPETITE_FACTOR }
        : line,
    ),
  };
}
