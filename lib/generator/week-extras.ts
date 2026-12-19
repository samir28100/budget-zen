import extrasJson from "@/data/week-extras.json";
import householdJson from "@/data/household.json";
import { catalog as defaultCatalog } from "./data";
import { CHILD_PORTION } from "./constants";
import { priceNeeds } from "./cost";
import { SECOND_TRIP_DAY } from "./compose";
import { buildShoppingList, round2 } from "./shopping-list";
import { pricedIngredient } from "./stores";
import type {
  FullWeekOptions,
  GeneratorInput,
  GeneratorSuccess,
  Ingredient,
  ShoppingGroup,
  ShoppingLine,
} from "./types";

/**
 * « Semaine complète » et « À racheter quand c'est fini » : ce que le menu ne couvre pas
 * (petits-déjeuners, pain, laitages, goûters, boissons chaudes, jus, hygiène et ménage).
 *
 * Repères officiels utilisés (PNNS, mangerbouger.fr, Santé publique France) :
 * - produits laitiers : « 2 par jour pour les adultes et 3 pour les enfants. Un produit laitier
 *   c'est par exemple un yaourt nature, un verre moyen de lait (150 mL), un morceau de fromage
 *   (30 g) » (« Aller vers une consommation de produits laitiers suffisante mais limitée ») ;
 * - fruits : « au moins 5 fruits et légumes par jour, par exemple 3 portions de légumes et
 *   2 fruits » ; une portion fait 80 à 100 g (« Augmenter les fruits et légumes ») ;
 * - jus de fruits : « pas plus d'un verre par jour. Pour les enfants de moins de 11 ans, pas
 *   plus d'1/2 verre » (« Réduire les boissons sucrées… »).
 * Tout le reste (pain, beurre, confiture, céréales, café, thé, poids d'un fruit, volume d'un
 * verre) n'a pas de grammage officiel : ce sont des ESTIMATIONS d'usage courant, signalées
 * comme telles sur le site. Les prix sont des prix moyens estimés, comme ceux des recettes.
 */

export const extraIngredients = extrasJson as unknown as Ingredient[];

export interface HouseholdItem extends Ingredient {
  /** Durée moyenne estimée d'un paquet pour une personne seule, en semaines. */
  weeksForOnePerson: number;
  kind: "hygiene" | "menage";
}
export const householdItems = householdJson as unknown as HouseholdItem[];

/** Quantités de référence. `estimated: true` : pas de repère officiel, estimation d'usage. */
export const EXTRA_REFERENCES = {
  /** Verre moyen de lait (PNNS). */
  milkGlassMl: { value: 150, estimated: false },
  /** Morceau de fromage (PNNS). */
  cheeseG: { value: 30, estimated: false },
  /** Un yaourt (pot de 125 g, PNNS : « un yaourt nature »). */
  yogurtG: { value: 125, estimated: false },
  /** Produits laitiers par jour (PNNS). */
  dairyPerDayAdult: { value: 2, estimated: false },
  dairyPerDayChild: { value: 3, estimated: false },
  /** Jus : 1 verre par jour au plus (adulte), 1/2 verre (enfant) (PNNS). Volume d'un verre : estimé. */
  juiceGlassMl: { value: 150, estimated: true },
  /** Un fruit (pomme moyenne) : estimation ; la portion PNNS fait 80 à 100 g. */
  fruitG: { value: 150, estimated: true },
  breadBreakfastG: { value: 60, estimated: true },
  butterG: { value: 10, estimated: true },
  jamG: { value: 20, estimated: true },
  cerealsG: { value: 40, estimated: true },
  oatsG: { value: 40, estimated: true },
  /** Pain servi avec un repas (déjeuner ou dîner). */
  breadMealG: { value: 50, estimated: true },
  /** Boissons chaudes par adulte et par jour, et café moulu par tasse. */
  hotDrinksPerDay: { value: 2, estimated: true },
  coffeePerCupG: { value: 7, estimated: true },
} as const;

const R = EXTRA_REFERENCES;

export const BREAKFAST_LABELS: Record<FullWeekOptions["breakfast"], string> = {
  pain: "Pain, beurre ou confiture",
  flocons: "Flocons d'avoine et lait",
  cereales: "Céréales et lait",
};

export const DEFAULT_FULL_WEEK: FullWeekOptions = {
  breakfast: "pain",
  coffee: true,
  tea: false,
  juice: false,
};

type Needs = Map<string, number>;

export interface ExtraBlock {
  key: "petit-dejeuner" | "pain" | "laitages" | "gouter" | "boissons-chaudes" | "jus";
  label: string;
  /** Ce que contient la ligne, en clair (« 1 yaourt par jour et par adulte… »). */
  detail: string;
  needs: Needs;
}

/** Jours où les enfants sont là, sur 7. */
function childDays(input: GeneratorInput) {
  if (input.children === 0) return 0;
  const mask = input.childrenDays ?? 0b1111111;
  let n = 0;
  for (let d = 0; d < 7; d++) if ((mask >> d) & 1) n++;
  return n;
}

/** Les ajouts « semaine complète », dans l'ordre d'affichage, avec leurs quantités de la semaine. */
export function fullWeekBlocks(input: GeneratorInput, options: FullWeekOptions): ExtraBlock[] {
  const adultDays = 7 * input.adults;
  const kidDays = childDays(input) * input.children;
  // Portions « mangeur » : un enfant compte pour 0,6 adulte (comme pour les repas).
  const eaterDays = adultDays + CHILD_PORTION * kidDays;
  const mealsPerDay = (input.meals.lunch ? 1 : 0) + (input.meals.dinner ? 1 : 0);
  const blocks: ExtraBlock[] = [];
  const add = (needs: Needs, id: string, qty: number) =>
    qty > 0 && needs.set(id, (needs.get(id) ?? 0) + qty);

  // Petit-déjeuner.
  const breakfast: Needs = new Map();
  const milkBreakfast = options.breakfast !== "pain";
  if (options.breakfast === "pain") {
    add(breakfast, "baguette", R.breadBreakfastG.value * eaterDays);
    add(breakfast, "beurre", R.butterG.value * eaterDays);
    add(breakfast, "confiture", R.jamG.value * eaterDays);
  } else {
    add(
      breakfast,
      options.breakfast === "flocons" ? "flocons-avoine" : "cereales",
      (options.breakfast === "flocons" ? R.oatsG.value : R.cerealsG.value) * eaterDays,
    );
    // Le verre de lait (150 mL) compte comme un des produits laitiers du jour (PNNS).
    add(breakfast, "lait", R.milkGlassMl.value * (adultDays + kidDays));
  }
  blocks.push({
    key: "petit-dejeuner",
    label: "Petits-déjeuners",
    detail: `${BREAKFAST_LABELS[options.breakfast]}, 7 jours`,
    needs: breakfast,
  });

  // Pain des repas.
  const bread: Needs = new Map();
  add(bread, "baguette", R.breadMealG.value * mealsPerDay * eaterDays);
  blocks.push({
    key: "pain",
    label: "Pain pour les repas",
    detail: `environ ${R.breadMealG.value} g par personne et par repas (estimation)`,
    needs: bread,
  });

  // Laitages : on complète jusqu'aux repères PNNS (2 par jour adulte, 3 enfant), le lait du
  // petit-déjeuner compris. Le fromage déjà dans les recettes n'est pas décompté (prudence).
  const dairy: Needs = new Map();
  const adultLeft = R.dairyPerDayAdult.value - (milkBreakfast ? 1 : 0);
  const kidLeft = R.dairyPerDayChild.value - (milkBreakfast ? 1 : 0);
  // Adulte : 1 yaourt, puis 1 morceau de fromage s'il en manque un. Enfant : yaourts.
  add(
    dairy,
    options.yogurtPot ? "yaourt-gros-pot" : "yaourt",
    R.yogurtG.value * (adultDays + (kidLeft - (adultLeft > 1 ? 1 : 0)) * kidDays),
  );
  if (adultLeft > 1) add(dairy, "fromage-bloc", R.cheeseG.value * (adultDays + kidDays));
  // Sans lactose : on laisse la personne choisir ses produits (non chiffrés ici).
  if (!input.constraints.lactoseFree)
    blocks.push({
      key: "laitages",
      label: "Laitages",
      detail:
        (adultLeft > 1
          ? "1 yaourt et 30 g de fromage par jour (2 produits laitiers, 3 pour les enfants)"
          : "1 yaourt par jour, avec le lait du matin (2 produits laitiers, 3 pour les enfants)") +
        (options.yogurtPot ? ", yaourt en gros pot" : ""),
      needs: dairy,
    });

  // Goûter ou en-cas : un fruit par personne et par jour.
  const snack: Needs = new Map();
  add(snack, "pommes", R.fruitG.value * (adultDays + kidDays));
  blocks.push({
    key: "gouter",
    label: "Goûter ou en-cas",
    detail: "1 fruit par personne et par jour (environ 150 g, estimation)",
    needs: snack,
  });

  // Café et/ou thé (adultes).
  if (options.coffee || options.tea) {
    const hot: Needs = new Map();
    const cups = R.hotDrinksPerDay.value * adultDays;
    const coffeeCups = options.coffee && options.tea ? cups / 2 : options.coffee ? cups : 0;
    add(hot, "cafe", coffeeCups * R.coffeePerCupG.value);
    add(hot, "the", cups - coffeeCups);
    blocks.push({
      key: "boissons-chaudes",
      label: options.coffee && options.tea ? "Café et thé" : options.coffee ? "Café" : "Thé",
      detail: `${R.hotDrinksPerDay.value} tasses par adulte et par jour (estimation)`,
      needs: hot,
    });
  }

  // Jus de fruits : 1 verre par jour au plus (PNNS), 1/2 verre pour un enfant.
  if (options.juice) {
    const juice: Needs = new Map();
    add(juice, "jus-orange", R.juiceGlassMl.value * (adultDays + kidDays / 2));
    blocks.push({
      key: "jus",
      label: "Jus de fruits",
      detail: "1 verre par jour (1/2 pour un enfant), le maximum conseillé",
      needs: juice,
    });
  }
  return blocks;
}

/** Personnes du foyer pour l'hygiène (un enfant compte comme une personne). */
export function householdPeople(input: GeneratorInput) {
  return input.adults + input.children;
}

/** Coût moyen lissé par semaine d'un produit : prix ÷ durée moyenne pour ce foyer. */
export function smoothedWeekly(item: HouseholdItem, people: number, price = item.price) {
  const weeks = item.weeksForOnePerson / Math.max(1, people);
  return price / Math.max(1, weeks);
}

export interface WeekOptions {
  /** Ajouts « semaine complète » (absent : seulement les repas). */
  fullWeek?: FullWeekOptions;
  /** Produits d'hygiène et de ménage qui manquent cette semaine. */
  hygiene?: string[];
  /** Ingrédients que la personne a déjà (« J'ai déjà ») : ils sortent de la liste. */
  owned?: string[];
}

export interface ExtraLine {
  key: ExtraBlock["key"];
  label: string;
  detail: string;
  /** Coût ajouté au total par cette ligne, en tenant compte des paquets déjà achetés. */
  cost: number;
}

export interface Alternative {
  label: string;
  saving: number;
  apply: Partial<FullWeekOptions>;
}

export interface WeekView {
  /** Courses des repas (après « J'ai déjà »). */
  mealsTotal: number;
  extras: ExtraLine[];
  extrasTotal: number;
  hygiene: ShoppingLine[];
  hygieneTotal: number;
  /** Coût moyen lissé par semaine de tout le poste hygiène et ménage, pour ce foyer. */
  hygieneSmoothedWeekly: number;
  total: number;
  groceriesTotal: number;
  pantryTotal: number;
  shoppingList: ShoppingGroup[];
  pantry: ShoppingLine[];
  /** Ce que la personne a déjà (sorti de la liste), avec ce que ça lui fait économiser. */
  owned: { ingredientId: string; name: string; saving: number }[];
  ownedSaving: number;
  /** Écart avec le budget saisi (positif : au-dessus du budget). */
  overBudget: number;
  alternatives: Alternative[];
  twoTrips: boolean;
}

function allIngredients(result: GeneratorSuccess): Map<string, Ingredient> {
  const store = result.input.store;
  const list = [...defaultCatalog.ingredients, ...extraIngredients, ...householdItems];
  return new Map(list.map((i) => [i.id, pricedIngredient(i, store)]));
}

function addAll(target: Needs, source: Needs | Record<string, number>, k = 1) {
  const entries = source instanceof Map ? source.entries() : Object.entries(source);
  for (const [id, q] of entries) target.set(id, (target.get(id) ?? 0) + q * k);
}

function without(needs: Needs, owned: Set<string>): Needs {
  return new Map([...needs].filter(([id]) => !owned.has(id)));
}

/** Part des courses du milieu de semaine pour un ajout quotidien (jeudi à dimanche). */
const SECOND_TRIP_SHARE = (7 - SECOND_TRIP_DAY) / 7;

/**
 * La semaine telle qu'elle s'affiche : repas, ajouts, hygiène, « J'ai déjà ». Les ajouts sont
 * comptés à la suite des repas, sur la même liste : un paquet de lait déjà acheté pour les
 * recettes sert aussi au petit-déjeuner. Le coût de chaque ligne est donc ce qu'elle ajoute
 * au total, et la somme des lignes est exactement le total.
 */
export function weekView(result: GeneratorSuccess, options: WeekOptions = {}): WeekView {
  const byId = allIngredients(result);
  const owned = new Set(options.owned ?? []);
  const twoTrips = Boolean(result.input.smallFridge);

  const needs: Needs = new Map();
  const second: Needs = new Map();
  addAll(needs, result.needs);
  if (result.secondTripNeeds) addAll(second, result.secondTripNeeds);
  const price = () =>
    priceNeeds(without(needs, owned), byId, {}, twoTrips ? without(second, owned) : undefined);

  const before = priceNeeds(needs, byId, {}, twoTrips ? second : undefined).total;
  let running = price().total;
  const mealsTotal = running;

  const extras: ExtraLine[] = [];
  if (options.fullWeek) {
    for (const block of fullWeekBlocks(result.input, options.fullWeek)) {
      addAll(needs, block.needs);
      if (twoTrips) addAll(second, block.needs, SECOND_TRIP_SHARE);
      const next = price().total;
      extras.push({
        key: block.key,
        label: block.label,
        detail: block.detail,
        cost: round2(next - running),
      });
      running = next;
    }
  }

  const final = price();
  const { groups, pantry } = buildShoppingList(
    without(needs, owned),
    byId,
    twoTrips ? without(second, owned) : undefined,
  );

  // Hygiène et ménage : un paquet de chaque produit coché.
  const people = householdPeople(result.input);
  const hygiene: ShoppingLine[] = householdItems
    .filter((h) => options.hygiene?.includes(h.id))
    .map((h) => {
      const item = byId.get(h.id)!;
      return {
        ingredientId: h.id,
        name: h.name,
        aisle: h.aisle,
        unit: h.unit,
        needed: 1,
        packs: 1,
        packLabel: h.pack.label,
        cost: item.price,
        pantry: false,
        ...(twoTrips ? { trip: 0 as const } : {}),
      };
    });
  const hygieneTotal = round2(hygiene.reduce((s, l) => s + l.cost, 0));
  const shoppingList = hygiene.length
    ? [
        ...groups,
        {
          aisle: "droguerie-hygiene" as const,
          label: "Hygiène et ménage",
          lines: hygiene,
          subtotal: hygieneTotal,
        },
      ]
    : groups;

  const ownedLines = [...owned]
    .filter((id) => needs.has(id))
    .map((id) => {
      const rest = new Set(owned);
      rest.delete(id);
      const withIt = priceNeeds(
        without(needs, rest),
        byId,
        {},
        twoTrips ? without(second, rest) : undefined,
      ).total;
      return { ingredientId: id, name: byId.get(id)!.name, saving: round2(withIt - final.total) };
    });

  const total = round2(final.total + hygieneTotal);
  const view: WeekView = {
    mealsTotal: round2(mealsTotal),
    extras,
    extrasTotal: round2(final.total - mealsTotal),
    hygiene,
    hygieneTotal,
    hygieneSmoothedWeekly: round2(
      householdItems.reduce((s, h) => s + smoothedWeekly(h, people, byId.get(h.id)!.price), 0),
    ),
    total,
    groceriesTotal: round2(final.groceries + hygieneTotal),
    pantryTotal: round2(final.pantry),
    shoppingList,
    pantry,
    owned: ownedLines,
    ownedSaving: round2(before - mealsTotal),
    overBudget: round2(total - result.input.budget),
    alternatives: [],
    twoTrips,
  };
  if (view.overBudget > 0 && options.fullWeek)
    view.alternatives = alternatives(result, options, total);
  return view;
}

/** Des options moins chères pour la semaine complète, avec ce qu'elles font gagner. */
function alternatives(
  result: GeneratorSuccess,
  options: WeekOptions,
  total: number,
): Alternative[] {
  const w = options.fullWeek!;
  const tries: { label: string; apply: Partial<FullWeekOptions> }[] = [];
  if (w.breakfast !== "flocons")
    tries.push({
      label: `Flocons d'avoine et lait au petit-déjeuner plutôt que ${w.breakfast === "cereales" ? "des céréales" : "pain et confiture"}`,
      apply: { breakfast: "flocons" },
    });
  if (w.coffee && !w.tea)
    tries.push({ label: "Du thé plutôt que du café", apply: { coffee: false, tea: true } });
  if (!w.yogurtPot)
    tries.push({
      label: "Yaourt nature en gros pot de 1 kg plutôt qu'en pack de 4",
      apply: { yogurtPot: true },
    });
  if (w.juice)
    tries.push({ label: "De l'eau du robinet plutôt que du jus", apply: { juice: false } });
  const out: Alternative[] = tries.map((t) => {
    const alt = weekView(result, { ...options, fullWeek: { ...w, ...t.apply } });
    return { label: t.label, saving: round2(total - alt.total), apply: t.apply };
  });
  return out.filter((a) => a.saving >= 0.1).sort((a, b) => b.saving - a.saving);
}

/** Ce que le total comprend et ne comprend pas, pour la ligne sous le total. */
export function coverage(
  input: GeneratorInput,
  mealCount: number,
  options: { fullWeek?: FullWeekOptions; hygiene?: boolean },
): { included: string[]; excluded: string[] } {
  const meals =
    input.meals.lunch && input.meals.dinner
      ? `${mealCount} repas midi et soir`
      : `${mealCount} ${input.meals.lunch ? "déjeuners" : "dîners"}`;
  const included = [meals, "épices et huile"];
  const excluded: string[] = [];
  const w = options.fullWeek;
  if (w) {
    included.push("petits-déjeuners", "pain", "laitages", "goûters");
    if (w.coffee && w.tea) included.push("café et thé");
    else if (w.coffee) included.push("café");
    else if (w.tea) included.push("thé");
    else excluded.push("café");
    if (w.juice) included.push("jus de fruits");
    else excluded.push("boissons");
  } else {
    excluded.push("petit-déjeuner", "café", "boissons");
  }
  if (options.hygiene) included.push("hygiène et ménage cochés");
  else excluded.push("hygiène");
  return { included, excluded };
}
