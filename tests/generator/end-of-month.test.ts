import { describe, expect, it } from "vitest";
import { planUntilPayday, type EndOfMonthInput } from "@/lib/generator/end-of-month";
import { catalog } from "@/lib/generator/data";
import { recipeDiet } from "@/lib/generator/filter";

const base: EndOfMonthInput = {
  money: 60,
  reserve: 10,
  days: 10,
  adults: 1,
  children: 0,
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  owned: [],
  pantryOwned: true,
  seed: 42,
};
const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));

describe("mode fin de mois", () => {
  it("couvre chaque repas jusqu'à la paie, sous l'argent disponible pour la nourriture", () => {
    for (const days of [1, 4, 10, 18, 31]) {
      for (const meals of [
        { lunch: true, dinner: true },
        { lunch: false, dinner: true },
      ]) {
        const money = 30 + days * 6;
        const r = planUntilPayday({ ...base, days, meals, money });
        expect(r.ok, `${days} jours`).toBe(true);
        if (!r.ok) continue;
        expect(r.days).toHaveLength(days);
        const perDay = meals.lunch ? 2 : 1;
        for (const d of r.days) expect(d.meals).toHaveLength(perDay);
        expect(r.total).toBeLessThanOrEqual(r.foodBudget);
        expect(r.leftAtPayday).toBeCloseTo(money - r.total, 2);
        expect(r.cushion).toBeCloseTo(money - base.reserve - r.total, 2);
      }
    }
  });

  it("ce qu'on a déjà chez soi coûte 0 € et fait baisser la note", () => {
    const owned = ["pates", "riz", "oeufs", "lentilles-vertes", "tomates-concassees", "oignons"];
    const empty = planUntilPayday({ ...base, money: 200 });
    const full = planUntilPayday({ ...base, money: 200, owned });
    expect(empty.ok && full.ok).toBe(true);
    if (!empty.ok || !full.ok) return;
    expect(full.fromHome.length).toBeGreaterThan(0);
    expect(full.fromHomeValue).toBeGreaterThan(0);
    expect(full.total).toBeLessThan(empty.total);
    // Un ingrédient pris à la maison n'est racheté que pour la quantité qui dépasse un paquet.
    for (const item of full.fromHome) {
      expect(item.used).toBeLessThanOrEqual(byId.get(item.ingredientId)!.pack.size + 0.1);
    }
  });

  it("fond de placard déjà présent : compté à 0 €", () => {
    const r = planUntilPayday(base);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.pantryTotal).toBe(0);
    expect(r.pantry.every((l) => l.cost === 0)).toBe(true);
  });

  it("respecte les contraintes alimentaires", () => {
    const r = planUntilPayday({
      ...base,
      money: 150,
      constraints: { vegetarian: true, porkFree: true, lactoseFree: false },
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const recipes = new Map(catalog.recipes.map((x) => [x.id, x]));
    for (const d of r.dishes) {
      expect(recipeDiet(recipes.get(d.recipeId)!, byId).vegetarian).toBe(true);
    }
  });

  it("jamais deux fois la même recette", () => {
    const r = planUntilPayday({ ...base, days: 31, money: 400 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const ids = r.dishes.map((d) => d.recipeId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("budget impossible : explique et donne le minimum, qui suffit vraiment", () => {
    const r = planUntilPayday({ ...base, money: 12, reserve: 0, days: 14, adults: 2 });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toBe("budget-too-low");
    expect(r.minimumFood).toBeGreaterThan(12);
    const retry = planUntilPayday({
      ...base,
      money: r.minimumFood!,
      reserve: 0,
      days: 14,
      adults: 2,
    });
    expect(retry.ok).toBe(true);
  });

  it("plus rien pour manger une fois la réserve mise de côté", () => {
    const r = planUntilPayday({ ...base, money: 30, reserve: 30 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe("no-food-budget");
  });

  it("même graine, même plan", () => {
    const a = planUntilPayday(base);
    const b = planUntilPayday(base);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe("fin de mois sans four", () => {
  it("aucune recette au four", () => {
    const r = planUntilPayday({
      ...base,
      days: 20,
      money: 300,
      constraints: { vegetarian: false, porkFree: false, lactoseFree: false, noOven: true },
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const recipes = new Map(catalog.recipes.map((x) => [x.id, x]));
    for (const d of r.dishes) expect(recipes.get(d.recipeId)!.oven, d.recipeId).toBe(false);
  });
});
