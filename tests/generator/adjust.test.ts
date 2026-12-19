import { describe, expect, it } from "vitest";
import { generateWeek, type GeneratorInput, type GeneratorSuccess } from "@/lib/generator";
import {
  editsOf,
  festiveIdeas,
  festiveSlot,
  FESTIVE_RECIPES,
  rebuildWeek,
  swapDish,
  withFestive,
  withoutFestive,
} from "@/lib/generator/adjust";
import { allowedRecipes } from "@/lib/generator/filter";
import { catalog } from "@/lib/generator/data";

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

  it("les repas de fête ne sortent jamais dans une semaine normale", () => {
    expect(FESTIVE_RECIPES.length).toBeGreaterThanOrEqual(4);
    const everyday = allowedRecipes(catalog, input).map((r) => r.id);
    for (const id of FESTIVE_RECIPES) expect(everyday).not.toContain(id);
    for (let seed = 1; seed < 30; seed++) {
      const r = generateWeek({ ...input, seed });
      if (r.ok) for (const d of r.dishes) expect(FESTIVE_RECIPES).not.toContain(d.recipeId);
    }
  });

  it("Noël : propose une vraie recette de fête, différente du plat prévu, sous le budget", () => {
    const base = week();
    const slot = festiveSlot(base, 3, "lunch")!; // jeudi 25 décembre, midi
    const ideas = festiveIdeas(base, editsOf(base), slot);
    expect(ideas.length).toBeGreaterThan(0);
    const planned = base.days[3].meals.find((m) => m.slot.meal === "lunch")!.recipeId;
    for (const idea of ideas) {
      expect(FESTIVE_RECIPES).toContain(idea.recipeId);
      expect(idea.recipeId).not.toBe(planned);
      expect(idea.total).toBeLessThanOrEqual(input.budget);
      expect(idea.costPerServing).toBeGreaterThan(0);
    }
  });

  it("le repas de fête ne remplace que ce repas, puis « Revenir au plat prévu » rétablit tout", () => {
    const base = week();
    const slot = festiveSlot(base, 3, "lunch")!;
    const idea = festiveIdeas(base, editsOf(base), slot)[0];
    const { edits, change } = withFestive(base, editsOf(base), slot, idea.recipeId);
    const next = rebuildWeek(base, edits);
    const meal = next.days[3].meals.find((m) => m.slot.meal === "lunch")!;
    expect(meal.recipeId).toBe(idea.recipeId);
    expect(meal.isLeftover).toBe(false);
    expect(next.total).toBeCloseTo(idea.total, 2);
    // Tous les autres repas de la semaine gardent leur plat.
    for (const day of base.days) {
      for (const m of day.meals) {
        if (day.day === 3 && m.slot.meal === "lunch") continue;
        const after = next.days[day.day].meals.find((x) => x.slot.meal === m.slot.meal)!;
        expect(after.recipeId).toBe(m.recipeId);
      }
    }
    const back = rebuildWeek(base, withoutFestive(base, edits, change));
    expect(back.total).toBe(base.total);
    expect(back.days).toEqual(base.days);
  });

  it("le 24 au soir et le 25 midi peuvent avoir chacun leur repas de fête", () => {
    const base = week();
    let edits = editsOf(base);
    const eve = festiveSlot(base, 3, "dinner")!;
    const day = festiveSlot(base, 4, "lunch")!;
    const a = withFestive(base, edits, eve, festiveIdeas(base, edits, eve)[0].recipeId);
    edits = a.edits;
    const ideas = festiveIdeas(base, edits, day);
    if (ideas.length === 0) return; // budget trop juste pour deux repas de fête
    const b = withFestive(base, edits, day, ideas[0].recipeId);
    const next = rebuildWeek(base, b.edits);
    expect(next.total).toBeLessThanOrEqual(input.budget);
    // On annule le premier : le second reste.
    const undone = rebuildWeek(base, withoutFestive(base, b.edits, a.change));
    expect(undone.days[3].meals.find((m) => m.slot.meal === "dinner")!.recipeId).toBe(
      base.days[3].meals.find((m) => m.slot.meal === "dinner")!.recipeId,
    );
    expect(undone.days[4].meals.find((m) => m.slot.meal === "lunch")!.recipeId).toBe(
      ideas[0].recipeId,
    );
  });
});
