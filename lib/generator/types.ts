export const AISLES = [
  "fruits-legumes",
  "boucherie-volaille",
  "cremerie",
  "boulangerie",
  "surgeles",
  "epicerie-salee",
  "epicerie-sucree",
  "condiments-epices",
] as const;
export type Aisle = (typeof AISLES)[number];

export const AISLE_LABELS: Record<Aisle, string> = {
  "fruits-legumes": "Fruits et légumes",
  "boucherie-volaille": "Boucherie, volaille, charcuterie",
  cremerie: "Crèmerie et frais",
  boulangerie: "Pain et boulangerie",
  surgeles: "Surgelés",
  "epicerie-salee": "Épicerie salée",
  "epicerie-sucree": "Épicerie sucrée",
  "condiments-epices": "Épices et condiments",
};

export type Unit = "g" | "ml" | "piece";

export interface Ingredient {
  id: string;
  name: string;
  aisle: Aisle;
  unit: Unit;
  pack: { size: number; label: string };
  /** Prix du paquet entier, en euros. */
  price: number;
  estimated: boolean;
  /** Mois du relevé, au format AAAA-MM. */
  priceDate: string;
  store: string;
  /** Fond de placard : compté au prorata de l'usage, affiché à part. */
  pantry?: boolean;
  diet: { vegetarian: boolean; porkFree: boolean; lactoseFree: boolean };
}

export const FAMILIES = [
  "pates",
  "riz-cereales",
  "legumineuses",
  "oeufs",
  "soupe",
  "gratin-four",
  "volaille",
  "viande",
  "poisson",
  "salade-complete",
  "galette-tarte",
] as const;
export type Family = (typeof FAMILIES)[number];

export interface Recipe {
  id: string;
  name: string;
  family: Family;
  minutes: number;
  batchFriendly: boolean;
  /** true si la recette demande un four. */
  oven: boolean;
  ingredients: { id: string; qtyPerServing: number }[];
  steps: string[];
}

export interface Catalog {
  ingredients: Ingredient[];
  recipes: Recipe[];
}

export type MealType = "lunch" | "dinner";
export type CookingMode = "express" | "batch";

export interface GeneratorInput {
  /** Budget courses de la semaine, de 20 à 120 €. */
  budget: number;
  adults: number;
  children: number;
  meals: { lunch: boolean; dinner: boolean };
  constraints: {
    vegetarian: boolean;
    porkFree: boolean;
    lactoseFree: boolean;
    /** Pas de four : seulement des recettes à la poêle, à la casserole ou sans cuisson. */
    noOven?: boolean;
  };
  mode: CookingMode;
  /** Gros appétit : féculents et légumes secs ×1,25 (haut de la fourchette des repères). */
  bigAppetite?: boolean;
  /**
   * Garde alternée : jours où les enfants sont là, en masque de bits (bit 0 = lundi … bit 6 =
   * dimanche). 127 ou absent = toute la semaine.
   */
  childrenDays?: number;
  /** Graine : même graine et mêmes paramètres = même semaine. */
  seed: number;
}

export interface Slot {
  day: number; // 0 = lundi
  meal: MealType;
}

export interface MealEntry {
  slot: Slot;
  recipeId: string;
  recipeName: string;
  family: Family;
  minutes: number;
  /** true si ce repas réutilise un plat cuisiné plus tôt (restes prévus). */
  isLeftover: boolean;
  costPerServing: number;
}

export interface DayMenu {
  day: number;
  label: string;
  /** Portions par repas ce jour-là. */
  servings: number;
  childrenPresent: boolean;
  meals: MealEntry[];
}

export interface ShoppingLine {
  ingredientId: string;
  name: string;
  aisle: Aisle;
  unit: Unit;
  /** Quantité réellement utilisée dans la semaine. */
  needed: number;
  /** Nombre de paquets à acheter (0 pour un fond de placard déjà présent). */
  packs: number;
  packLabel: string;
  /** Coût compté dans le total : paquets entiers, ou prorata pour le fond de placard. */
  cost: number;
  pantry: boolean;
}

export interface ShoppingGroup {
  aisle: Aisle;
  label: string;
  lines: ShoppingLine[];
  subtotal: number;
}

export interface CookedDish {
  recipeId: string;
  recipeName: string;
  /** Nombre de repas couverts par ce plat. */
  slots: Slot[];
  servings: number;
}

export interface GeneratorSuccess {
  ok: true;
  input: GeneratorInput;
  /** Portions par repas quand tout le monde est là. */
  servingsPerMeal: number;
  /** true si les enfants ne sont là que certains jours. */
  partialChildren: boolean;
  days: DayMenu[];
  dishes: CookedDish[];
  shoppingList: ShoppingGroup[];
  pantry: ShoppingLine[];
  /** Courses (paquets entiers) + fond de placard au prorata. */
  total: number;
  groceriesTotal: number;
  pantryTotal: number;
  /** Valeur des restes de paquets entamés, qui resteront pour la semaine suivante. */
  leftoverValue: number;
  remaining: number;
}

export interface GeneratorFailure {
  ok: false;
  input: GeneratorInput;
  reason: "budget-too-low" | "not-enough-recipes" | "invalid-input";
  explanation: string;
  /** Budget minimum réaliste, arrondi aux 5 € supérieurs (absent si aucune semaine n'est possible). */
  minimumBudget?: number;
}

export type GeneratorResult = GeneratorSuccess | GeneratorFailure;
