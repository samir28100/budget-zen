import { describe, expect, it } from "vitest";
import {
  decodeInput,
  encodeInput,
  generateWeek,
  type GeneratorInput,
  type GeneratorSuccess,
} from "@/lib/generator";
import { catalog } from "@/lib/generator/data";
import { rebuildWeek, editsOf } from "@/lib/generator/adjust";
import { householdRecipe, profileCounts, profileSummary } from "@/lib/generator/profiles";
import { pricedCatalog, SUPERMARKET_GAP } from "@/lib/generator/stores";
import { coverage, DEFAULT_FULL_WEEK, weekView } from "@/lib/generator/week-extras";
import {
  LEFTOVER_MAX_DAYS,
  mealProfile,
  missingGroups,
  SPORT_PROTEIN_FACTOR,
  withSport,
} from "@/lib/nutrition";
import { FEATURES } from "@/lib/features";

const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));

const base: GeneratorInput = {
  budget: 60,
  adults: 2,
  children: 0,
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "batch",
  seed: 77,
};

function ok(input: GeneratorInput): GeneratorSuccess {
  const r = generateWeek(input);
  if (!r.ok) throw new Error(`${r.reason} : ${r.explanation}`);
  return r;
}

function linesTotal(r: { shoppingList: { subtotal: number }[]; pantry: { cost: number }[] }) {
  return (
    r.shoppingList.reduce((s, g) => s + g.subtotal, 0) + r.pantry.reduce((s, l) => s + l.cost, 0)
  );
}

describe("profil « Sportif » (Anses 0,83 → 1,1 g/kg/j)", () => {
  it("le facteur vient des deux références documentées", () => {
    expect(SPORT_PROTEIN_FACTOR).toBeCloseTo(1.1 / 0.83, 6);
  });

  it("chaque recette a ses protéines × 1,33, sans perdre ni féculents ni légumes", () => {
    for (const r of catalog.recipes) {
      const before = mealProfile(r, byId);
      const after = mealProfile(withSport(r, byId), byId);
      expect(after.proteinPortions, r.id).toBeCloseTo(
        before.proteinPortions * SPORT_PROTEIN_FACTOR,
        2,
      );
      expect(after.starchPortions, r.id).toBeGreaterThanOrEqual(before.starchPortions - 1e-9);
      expect(after.vegetablesG, r.id).toBeGreaterThanOrEqual(before.vegetablesG - 1e-9);
      expect(missingGroups(after), r.id).toEqual([]);
    }
  });

  it("le supplément vient des sources les moins chères, jamais d'un complément", () => {
    const allowed = new Set([...catalog.ingredients.map((i) => i.id)]);
    for (const r of catalog.recipes) {
      const sport = withSport(r, byId);
      const added = sport.ingredients.filter((l) => !r.ingredients.some((x) => x.id === l.id));
      for (const l of added) expect(["fromage-blanc", "oeufs"]).toContain(l.id);
      for (const l of sport.ingredients) expect(allowed.has(l.id)).toBe(true);
    }
    // Sans lactose : des œufs plutôt que du fromage blanc.
    const colin = catalog.recipes.find((r) => r.id === "colin-riz-citron")!;
    const lf = withSport(colin, byId, { lactoseFree: true });
    expect(lf.ingredients.some((l) => l.id === "fromage-blanc")).toBe(false);
  });

  it("1 sportif + 1 normal : chaque ligne est la moyenne des deux", () => {
    const r = catalog.recipes.find((x) => x.id === "chili-con-carne")!;
    const input = { ...base, profiles: { big: 0, sport: 1 } };
    const mixed = householdRecipe(r, input, byId);
    const sport = withSport(r, byId);
    for (const line of mixed.ingredients) {
      const n = r.ingredients.find((l) => l.id === line.id)?.qtyPerServing ?? 0;
      const s = sport.ingredients.find((l) => l.id === line.id)?.qtyPerServing ?? 0;
      expect(line.qtyPerServing, line.id).toBeCloseTo((n + s) / 2, 6);
    }
  });

  it("le profil apparaît dans le récap et le menu se recalcule", () => {
    expect(profileSummary({ adults: 2, profiles: { big: 0, sport: 2 } })).toBe("profil sportif");
    expect(profileSummary({ adults: 2, profiles: { big: 0, sport: 1 } })).toBe(
      "1 normal + 1 sportif",
    );
    expect(profileSummary({ adults: 2, bigAppetite: true })).toBe("profil gros appétit");
    const r = ok({ ...base, profiles: { big: 0, sport: 2 } });
    expect(r.total).toBeLessThanOrEqual(r.input.budget);
    expect(linesTotal(r)).toBeCloseTo(r.total, 1);
    // Retoucher un plat garde le profil.
    expect(rebuildWeek(r, editsOf(r)).total).toBeCloseTo(r.total, 2);
  });
});

describe("codes de menu", () => {
  it("les nouveaux réglages font l'aller-retour dans le code", () => {
    const input: GeneratorInput = {
      ...base,
      profiles: { big: 1, sport: 1 },
      store: "supermarche",
      smallFridge: true,
      noFreezer: true,
      fullWeek: { breakfast: "flocons", coffee: false, tea: true, juice: true, yogurtPot: true },
    };
    expect(decodeInput(encodeInput(input))).toEqual(input);
  });

  it("les anciens codes restent identiques (gros appétit pour tous = ancien bit)", () => {
    const old = { ...base, bigAppetite: true };
    const code = encodeInput(old);
    expect(encodeInput({ ...base, profiles: { big: 2, sport: 0 } })).toBe(code);
    expect(decodeInput(code)).toEqual(old);
    expect(profileCounts(decodeInput(code)!)).toEqual({ normal: 0, big: 2, sport: 0 });
    expect(encodeInput(base)).toBe(encodeInput({ ...base, store: "discount" }));
  });
});

describe("type de magasin", () => {
  it("supermarché classique : prix × (1 + écart documenté), jamais par enseigne", () => {
    expect(SUPERMARKET_GAP).toBeGreaterThan(0.08);
    expect(SUPERMARKET_GAP).toBeLessThan(0.09);
    const priced = pricedCatalog(catalog, "supermarche");
    const pates = priced.ingredients.find((i) => i.id === "pates")!;
    expect(pates.price).toBeCloseTo(Math.round(0.85 * (1 + SUPERMARKET_GAP) * 100) / 100, 2);
    const r = ok({ ...base, store: "supermarche" });
    expect(linesTotal(r)).toBeCloseTo(r.total, 1);
  });
});

describe("petit frigo", () => {
  it("2 repas par session, courses en 2 fois, restes mangés dans les 3 jours", () => {
    const r = ok({ ...base, smallFridge: true, constraints: { ...base.constraints } });
    for (const d of r.dishes) expect(d.slots.length).toBeLessThanOrEqual(2);
    const lines = r.shoppingList.flatMap((g) => g.lines);
    // Viande et crèmerie des plats de jeudi à dimanche : achetées au 2e passage.
    const late = r.dishes.filter((d) => d.slots[0].day >= 3).map((d) => d.recipeId);
    const fragileLate = catalog.recipes
      .filter((x) => late.includes(x.id))
      .flatMap((x) => x.ingredients.map((l) => byId.get(l.id)!))
      .filter((i) => i.aisle === "boucherie-volaille" || i.aisle === "cremerie");
    for (const i of fragileLate)
      expect(
        lines.some((l) => l.ingredientId === i.id && l.trip === 1),
        i.id,
      ).toBe(true);
    // Rien du placard ni des surgelés au 2e passage.
    for (const l of lines.filter((x) => x.trip === 1))
      expect(["cremerie", "boucherie-volaille", "fruits-legumes", "boulangerie"]).toContain(
        l.aisle,
      );
    expect(linesTotal(r)).toBeCloseTo(r.total, 1);
  });

  it("pas de congélateur : aucun surgelé", () => {
    const r = ok({ ...base, smallFridge: true, noFreezer: true });
    expect(r.shoppingList.some((g) => g.aisle === "surgeles")).toBe(false);
  });

  it("aucun plat n'est mangé plus de 3 jours après avoir été cuisiné", () => {
    for (const mode of ["batch", "express"] as const)
      for (const seed of [1, 2, 3])
        for (const meals of [
          { lunch: true, dinner: true },
          { lunch: false, dinner: true },
        ]) {
          const r = generateWeek({ ...base, mode, seed, meals, budget: 120 });
          if (!r.ok) continue;
          for (const d of r.dishes)
            expect(d.slots.at(-1)!.day - d.slots[0].day).toBeLessThan(LEFTOVER_MAX_DAYS);
        }
  });
});

describe("semaine complète, hygiène, « J'ai déjà »", () => {
  const r = ok(base);

  it("sans option, la vue redonne exactement le total du générateur", () => {
    const v = weekView(r);
    expect(v.total).toBeCloseTo(r.total, 2);
    expect(v.extras).toEqual([]);
  });

  it("chaque ajout a sa ligne, et les lignes font exactement le total", () => {
    const v = weekView(r, { fullWeek: DEFAULT_FULL_WEEK, hygiene: ["lessive", "dentifrice"] });
    expect(v.extras.map((e) => e.key)).toEqual([
      "petit-dejeuner",
      "pain",
      "laitages",
      "gouter",
      "boissons-chaudes",
    ]);
    for (const e of v.extras) expect(e.cost).toBeGreaterThan(0);
    const sum = v.mealsTotal + v.extras.reduce((s, e) => s + e.cost, 0) + v.hygieneTotal;
    expect(sum).toBeCloseTo(v.total, 1);
    expect(linesTotal(v)).toBeCloseTo(v.total, 1);
    expect(v.hygiene.map((h) => h.ingredientId).sort()).toEqual(["dentifrice", "lessive"]);
    expect(v.hygieneSmoothedWeekly).toBeGreaterThan(0);
  });

  it("au-dessus du budget : l'écart et des alternatives moins chères", () => {
    const tight = ok({ ...base, budget: 40 });
    const v = weekView(tight, {
      fullWeek: { ...DEFAULT_FULL_WEEK, breakfast: "cereales", juice: true },
    });
    expect(v.overBudget).toBeCloseTo(v.total - 40, 2);
    expect(v.alternatives.length).toBeGreaterThan(0);
    for (const a of v.alternatives) expect(a.saving).toBeGreaterThan(0);
    expect(v.alternatives.map((a) => a.label).join(" ")).toContain("Flocons d'avoine");
  });

  it("« J'ai déjà » sort l'ingrédient de la liste et baisse le total", () => {
    const id = r.shoppingList[0].lines[0].ingredientId;
    const v = weekView(r, { owned: [id, "sel"] });
    expect(v.shoppingList.flatMap((g) => g.lines).some((l) => l.ingredientId === id)).toBe(false);
    expect(v.pantry.some((l) => l.ingredientId === "sel")).toBe(false);
    expect(v.total).toBeLessThan(r.total);
    expect(v.ownedSaving).toBeCloseTo(r.total - v.total, 2);
  });

  it("la ligne « compris / non compris » suit les options", () => {
    expect(coverage(base, 14, {})).toEqual({
      included: ["14 repas midi et soir", "épices et huile"],
      excluded: ["petit-déjeuner", "café", "boissons", "hygiène"],
    });
    const full = coverage(base, 14, {
      fullWeek: { ...DEFAULT_FULL_WEEK, juice: true },
      hygiene: true,
    });
    expect(full.excluded).toEqual([]);
    expect(full.included).toContain("petits-déjeuners");
  });

  it("l'encart « Et le reste du mois ? » est prêt mais désactivé", () => {
    expect(FEATURES.restOfMonthCard).toBe(false);
  });
});
