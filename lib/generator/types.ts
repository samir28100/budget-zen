export const AISLES = [
  "fruits-legumes",
  "boucherie-volaille",
  "cremerie",
  "boulangerie",
  "surgeles",
  "epicerie-salee",
  "epicerie-sucree",
  "condiments-epices",
  "boissons",
  "droguerie-hygiene",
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
  boissons: "Café, thé et boissons",
  "droguerie-hygiene": "Hygiène et ménage",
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
  /**
   * Repas de fête petit budget : jamais tiré au sort dans une semaine normale, proposé seulement
   * le 24 au soir, le 25, le 31 au soir et le 1er janvier (bouton « Le remplacer par… »).
   */
  festive?: boolean;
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
  /**
   * Ancien réglage « gros appétit » pour tous les adultes (féculents et légumes secs ×1,25).
   * Gardé pour les anciens liens ; équivaut à `profiles: { big: adults, sport: 0 }`.
   */
  bigAppetite?: boolean;
  /** Profil de chaque adulte : combien ont un gros appétit, combien sont sportifs (le reste : normal). */
  profiles?: { big: number; sport: number };
  /** Type de magasin : les prix relevés sont ceux d'une enseigne discount. */
  store?: StoreType;
  /** Petit frigo : sessions de 2 repas, courses en 2 fois, moins de frais à stocker. */
  smallFridge?: boolean;
  /** Pas de congélateur : aucun surgelé ni plat à congeler. */
  noFreezer?: boolean;
  /** Semaine complète : petits-déjeuners, pain, laitages, goûters, boissons (hors repas). */
  fullWeek?: FullWeekOptions;
  /**
   * Garde alternée : jours où les enfants sont là, en masque de bits (bit 0 = lundi … bit 6 =
   * dimanche). 127 ou absent = toute la semaine.
   */
  childrenDays?: number;
  /** Graine : même graine et mêmes paramètres = même semaine. */
  seed: number;
}

export type StoreType = "discount" | "supermarche";
export type Profile = "normal" | "big" | "sport";
export type BreakfastType = "pain" | "flocons" | "cereales";

export interface FullWeekOptions {
  breakfast: BreakfastType;
  coffee: boolean;
  tea: boolean;
  /** Jus de fruits (boisson hors eau du robinet). */
  juice: boolean;
  /** Yaourt nature en gros pot de 1 kg plutôt qu'en pack de 4. */
  yogurtPot?: boolean;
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
  /** Petit frigo : 0 = courses du début de semaine, 1 = courses du milieu de semaine. */
  trip?: 0 | 1;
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
  /** Quantités exactes de la semaine, par ingrédient (objets simples : transmis au navigateur). */
  needs: Record<string, number>;
  /** Petit frigo : part des besoins achetée en milieu de semaine. */
  secondTripNeeds?: Record<string, number>;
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
