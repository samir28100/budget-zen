import fs from "node:fs";
import path from "node:path";
import { sampleMenuCodes, sampleMenus } from "@/lib/sample-menus";
import { describe, expect, it } from "vitest";
import {
  decodeInput,
  encodeInput,
  EXPRESS_MAX_MINUTES,
  generateWeek,
  type GeneratorInput,
  type GeneratorSuccess,
} from "@/lib/generator";
import { catalog } from "@/lib/generator/data";
import { recipeDiet } from "@/lib/generator/filter";
import { createRandom } from "@/lib/generator/random";

const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));
const recipesById = new Map(catalog.recipes.map((r) => [r.id, r]));

const base: GeneratorInput = {
  budget: 50,
  adults: 2,
  children: 0,
  meals: { lunch: false, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "express",
  seed: 1,
};

/** Vérifie toutes les règles qu'une semaine générée doit respecter. */
function checkWeek(r: GeneratorSuccess) {
  const { input } = r;
  // 1. Budget respecté.
  expect(r.total).toBeLessThanOrEqual(input.budget);
  // 2. Chaque créneau demandé reçoit exactement un repas.
  const perDay = (input.meals.lunch ? 1 : 0) + (input.meals.dinner ? 1 : 0);
  for (const day of r.days) expect(day.meals).toHaveLength(perDay);
  // 3. Pas de recette répétée (hors restes prévus du même plat).
  const cooked = r.dishes.map((d) => d.recipeId);
  expect(new Set(cooked).size).toBe(cooked.length);
  // 4. Contraintes et temps respectés.
  for (const id of cooked) {
    const recipe = recipesById.get(id)!;
    const diet = recipeDiet(recipe, byId);
    if (input.constraints.vegetarian) expect(diet.vegetarian, id).toBe(true);
    if (input.constraints.porkFree) expect(diet.porkFree, id).toBe(true);
    if (input.constraints.lactoseFree) expect(diet.lactoseFree, id).toBe(true);
    if (input.mode === "express") expect(recipe.minutes).toBeLessThanOrEqual(EXPRESS_MAX_MINUTES);
    if (input.mode === "batch") expect(recipe.batchFriendly).toBe(true);
  }
  // 5. Le total correspond bien à la liste de courses.
  const listTotal =
    r.shoppingList.reduce((s, g) => s + g.subtotal, 0) + r.pantry.reduce((s, l) => s + l.cost, 0);
  expect(listTotal).toBeCloseTo(r.total, 1);
}

describe("generateWeek", () => {
  it("compose une semaine de dîners pour 2 à 50 €", () => {
    const r = generateWeek(base);
    expect(r.ok).toBe(true);
    if (r.ok) checkWeek(r);
  });

  it("respecte budget, contraintes et variété sur 120 combinaisons tirées au hasard", () => {
    const rng = createRandom(2026);
    let successes = 0;
    for (let i = 0; i < 120; i++) {
      const lunch = rng.next() < 0.5;
      const input: GeneratorInput = {
        budget: 20 + 5 * rng.int(21),
        adults: 1 + rng.int(4),
        children: rng.int(3),
        meals: { lunch, dinner: !lunch || rng.next() < 0.7 },
        constraints: {
          vegetarian: rng.next() < 0.3,
          porkFree: rng.next() < 0.3,
          lactoseFree: rng.next() < 0.3,
        },
        mode: rng.next() < 0.5 ? "express" : "batch",
        seed: rng.int(0xffffff),
      };
      const r = generateWeek(input);
      if (r.ok) {
        successes++;
        checkWeek(r);
      } else {
        expect(r.reason).not.toBe("invalid-input");
        if (r.reason === "budget-too-low") expect(r.minimumBudget).toBeGreaterThan(input.budget);
      }
    }
    expect(successes).toBeGreaterThan(40);
  }, 60_000);

  it("respecte chaque combinaison de contraintes, en express comme en batch", () => {
    for (const mode of ["express", "batch"] as const) {
      for (let mask = 0; mask < 8; mask++) {
        const input: GeneratorInput = {
          ...base,
          budget: 120,
          meals: { lunch: true, dinner: true },
          mode,
          constraints: {
            vegetarian: !!(mask & 1),
            porkFree: !!(mask & 2),
            lactoseFree: !!(mask & 4),
          },
        };
        const r = generateWeek(input);
        expect(r.ok, `${mode} ${mask}`).toBe(true);
        if (r.ok) checkWeek(r);
      }
    }
  }, 30_000);

  it("le mode batch cuisine moins de plats que de repas (restes prévus)", () => {
    const r = generateWeek({
      ...base,
      budget: 80,
      meals: { lunch: true, dinner: true },
      mode: "batch",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.dishes.length).toBeLessThan(14);
      expect(r.days.flatMap((d) => d.meals).some((m) => m.isLeftover)).toBe(true);
    }
  });

  it("même graine = même semaine, autre graine = autre semaine", () => {
    const a = generateWeek(base);
    const b = generateWeek(base);
    const c = generateWeek({ ...base, seed: 999 });
    expect(a).toEqual(b);
    const ids = (r: typeof a) => (r.ok ? r.dishes.map((d) => d.recipeId).join() : "");
    expect(ids(a)).not.toBe(ids(c));
  });

  describe("budget impossible", () => {
    const tooLow: GeneratorInput = {
      ...base,
      budget: 20,
      adults: 4,
      children: 2,
      meals: { lunch: true, dinner: true },
    };

    it("explique pourquoi et propose un budget minimum réaliste", () => {
      const r = generateWeek(tooLow);
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.reason).toBe("budget-too-low");
        expect(r.minimumBudget).toBeGreaterThan(20);
        expect(r.minimumBudget! % 5).toBe(0);
        expect(r.explanation).toContain(`${r.minimumBudget} €`);
      }
    });

    it("le budget minimum proposé permet bien de générer une semaine", () => {
      const r = generateWeek(tooLow);
      if (r.ok || !r.minimumBudget || r.minimumBudget > 120) return;
      for (const seed of [1, 2, 3]) {
        const again = generateWeek({ ...tooLow, budget: r.minimumBudget, seed });
        expect(again.ok).toBe(true);
        if (again.ok) checkWeek(again);
      }
    });
  });

  it("refuse une entrée invalide (aucun repas choisi)", () => {
    const r = generateWeek({ ...base, meals: { lunch: false, dinner: false } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe("invalid-input");
  });
});

describe("code de menu", () => {
  it("encode et décode les paramètres sans perte", () => {
    const input: GeneratorInput = {
      budget: 120,
      adults: 6,
      children: 6,
      meals: { lunch: true, dinner: false },
      constraints: { vegetarian: true, porkFree: false, lactoseFree: true },
      mode: "batch",
      seed: 0xabcdef,
    };
    expect(decodeInput(encodeInput(input))).toEqual(input);
    expect(decodeInput(encodeInput(base))).toEqual(base);
    const big = { ...input, bigAppetite: true };
    expect(decodeInput(encodeInput(big))).toEqual(big);
    // Les anciens codes (sans « gros appétit ») restent valides et inchangés.
    expect(encodeInput({ ...input, bigAppetite: false })).toBe(encodeInput(input));
  });

  it("rejette un code invalide", () => {
    expect(decodeInput("pas-un-code")).toBeNull();
    expect(decodeInput("")).toBeNull();
  });
});

describe("menus affichés sur le site", () => {
  it("les 3 menus types de l'accueil tiennent dans leur budget", () => {
    for (const menu of sampleMenus) {
      const r = generateWeek(menu.input);
      expect(r.ok, menu.title).toBe(true);
    }
  });

  it("chaque <MenuSemaine> des articles donne un menu valide", () => {
    const dirs = ["content/conseils", "content/mon-budget-en-vrai"];
    const codes = dirs.flatMap((d) =>
      fs
        .readdirSync(d)
        .filter((f) => f.endsWith(".mdx"))
        .flatMap((f) =>
          [
            ...fs.readFileSync(path.join(d, f), "utf8").matchAll(/<MenuSemaine code="([^"]+)"/g),
          ].map((m) => m[1]),
        ),
    );
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) {
      const input = decodeInput(code);
      expect(input, code).not.toBeNull();
      expect(generateWeek(input!).ok, code).toBe(true);
    }
  });

  it("un code avec des zéros en tête est refusé (une seule URL par menu)", () => {
    expect(decodeInput(`0${sampleMenuCodes[0]}`)).toBeNull();
  });
});

describe("budget minimum pour un grand foyer très contraint", () => {
  it("propose un budget minimum plutôt qu'un manque de recettes", () => {
    const r = generateWeek({
      budget: 20,
      adults: 6,
      children: 6,
      meals: { lunch: true, dinner: true },
      constraints: { vegetarian: true, porkFree: false, lactoseFree: true },
      mode: "express",
      seed: 3,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toBe("budget-too-low");
      expect(r.minimumBudget).toBeGreaterThan(20);
    }
  });
});

describe("garde alternée", () => {
  const weekend: GeneratorInput = {
    ...base,
    budget: 60,
    adults: 1,
    children: 2,
    meals: { lunch: true, dinner: true },
    childrenDays: 0b1100000, // samedi et dimanche
  };

  it("compte les portions des enfants seulement les jours où ils sont là", () => {
    const r = generateWeek(weekend);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    checkWeek(r);
    expect(r.partialChildren).toBe(true);
    expect(r.days[0].servings).toBe(1); // lundi : 1 adulte
    expect(r.days[5].servings).toBeCloseTo(2.2); // samedi : 1 + 2 × 0,6
    expect(r.days.map((d) => d.childrenPresent)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
    // Portions de chaque plat = somme des portions des repas qu'il couvre.
    for (const dish of r.dishes) {
      const expected = dish.slots.reduce((s, slot) => s + r.days[slot.day].servings, 0);
      expect(dish.servings).toBeCloseTo(expected);
    }
  });

  it("coûte moins cher qu'avec les enfants toute la semaine", () => {
    const partial = generateWeek({ ...weekend, budget: 120 });
    const full = generateWeek({ ...weekend, budget: 120, childrenDays: undefined });
    expect(partial.ok && full.ok).toBe(true);
    if (partial.ok && full.ok) {
      const total = (r: typeof partial) =>
        r.ok ? r.dishes.reduce((s, d) => s + d.servings, 0) : 0;
      expect(total(partial)).toBeLessThan(total(full));
    }
  });

  it("le code du menu garde les jours, et les anciens codes restent valides", () => {
    expect(decodeInput(encodeInput(weekend))).toEqual(weekend);
    // Un menu sans garde alternée garde le même code qu'avant.
    expect(encodeInput({ ...weekend, childrenDays: undefined })).toBe(
      encodeInput({ ...weekend, childrenDays: 0b1111111 }),
    );
    expect(decodeInput(sampleMenuCodes[2])?.childrenDays).toBeUndefined();
  });

  it("refuse une semaine sans aucun jour avec les enfants", () => {
    const r = generateWeek({ ...weekend, childrenDays: 0 });
    expect(r.ok).toBe(false);
  });
});

describe("pas de four", () => {
  const input: GeneratorInput = {
    ...base,
    budget: 60,
    meals: { lunch: true, dinner: true },
    constraints: { vegetarian: false, porkFree: false, lactoseFree: false, noOven: true },
  };
  const recipes = new Map(catalog.recipes.map((r) => [r.id, r]));

  it("aucune recette au four, en express comme en batch", () => {
    for (const mode of ["express", "batch"] as const) {
      const r = generateWeek({ ...input, mode, budget: 120 });
      expect(r.ok, mode).toBe(true);
      if (r.ok)
        for (const d of r.dishes) expect(recipes.get(d.recipeId)!.oven, d.recipeId).toBe(false);
    }
  });

  it("le code du menu garde l'option, et les anciens codes restent valides", () => {
    expect(decodeInput(encodeInput(input))).toEqual(input);
    const { noOven: _, ...without } = input.constraints;
    void _;
    expect(encodeInput({ ...input, constraints: without })).toBe(
      encodeInput({ ...input, constraints: { ...without, noOven: false } }),
    );
  });
});
