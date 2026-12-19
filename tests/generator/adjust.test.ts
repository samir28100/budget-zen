import { describe, expect, it } from "vitest";
import { generateWeek, type GeneratorInput, type GeneratorSuccess } from "@/lib/generator";
import {
  dishIndexForDay,
  editsOf,
  festiveCandidate,
  FESTIVE_RECIPES,
  rebuildWeek,
  swapDish,
} from "@/lib/generator/adjust";

const input: GeneratorInput = {
  budget: 40,
  adults: 2,
  children: 0,
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "batch",
  seed: 1234,
};

function week(): GeneratorSuccess {
  const r = generateWeek(input);
  if (!r.ok) throw new Error("semaine attendue");
  return r;
}

describe("retouches d'une semaine", () => {
  it("recomposer sans changement redonne exactement la même semaine", () => {
    const base = week();
    const again = rebuildWeek(base, editsOf(base));
    expect(again.total).toBe(base.total);
    expect(again.shoppingList).toEqual(base.shoppingList);
    expect(again.days).toEqual(base.days);
  });

  it("garde le réglage « gros appétit » quand on recompose la semaine", () => {
    const big = generateWeek({ ...input, budget: 60, bigAppetite: true });
    if (!big.ok) throw new Error("semaine attendue");
    const again = rebuildWeek(big, editsOf(big));
    expect(again.total).toBe(big.total);
    expect(again.shoppingList).toEqual(big.shoppingList);
  });

  it("« Changer ce plat » ne change qu'un plat, reste sous le budget et met tout à jour", () => {
    const base = week();
    const edits = swapDish(base, editsOf(base), 1);
    expect(edits).not.toBeNull();
    const next = rebuildWeek(base, edits!);
    expect(next.dishes[1].recipeId).not.toBe(base.dishes[1].recipeId);
    next.dishes.forEach((d, i) => {
      if (i !== 1) expect(d.recipeId).toBe(base.dishes[i].recipeId);
      expect(d.slots).toEqual(base.dishes[i].slots);
    });
    expect(next.total).toBeLessThanOrEqual(input.budget);
    expect(next.remaining).toBeCloseTo(input.budget - next.total, 2);
    const listTotal =
      next.shoppingList.reduce((s, g) => s + g.subtotal, 0) +
      next.pantry.reduce((s, l) => s + l.cost, 0);
    expect(listTotal).toBeCloseTo(next.total, 1);
    // Pas de doublon dans la semaine.
    expect(new Set(next.dishes.map((d) => d.recipeId)).size).toBe(next.dishes.length);
  });

  it("deux clics proposent deux plats différents", () => {
    const base = week();
    const a = swapDish(base, editsOf(base), 0, 0)!;
    const b = swapDish(base, editsOf(base), 0, 1)!;
    expect(a.recipeIds[0]).not.toBe(b.recipeIds[0]);
  });

  it("changer les portions d'un plat recalcule le total", () => {
    const base = week();
    const edits = editsOf(base);
    edits.servings[0] = base.dishes[0].servings + 2;
    const next = rebuildWeek(base, edits);
    expect(next.dishes[0].servings).toBe(base.dishes[0].servings + 2);
    expect(next.total).toBeGreaterThan(base.total - 0.001);
  });

  it("propose un repas de fête qui tient dans le budget", () => {
    const base = week();
    const index = dishIndexForDay(base, 4);
    const id = festiveCandidate(base, editsOf(base), index);
    if (id) {
      expect(FESTIVE_RECIPES).toContain(id);
      const ids = editsOf(base).recipeIds;
      ids[index] = id;
      expect(rebuildWeek(base, { ...editsOf(base), recipeIds: ids }).total).toBeLessThanOrEqual(
        input.budget,
      );
    }
  });
});
