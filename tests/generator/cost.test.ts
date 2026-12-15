import { describe, expect, it } from "vitest";
import { computeTotals, packsFor } from "@/lib/generator/cost";
import type { Ingredient, Recipe } from "@/lib/generator/types";

const ing = (
  id: string,
  size: number,
  price: number,
  extra: Partial<Ingredient> = {},
): Ingredient => ({
  id,
  name: id,
  aisle: "epicerie-salee",
  unit: "g",
  pack: { size, label: `${size} g` },
  price,
  estimated: true,
  priceDate: "2026-12",
  store: "test",
  diet: { vegetarian: true, porkFree: true, lactoseFree: true },
  ...extra,
});
const recipe = (id: string, lines: [string, number][]): Recipe => ({
  id,
  name: id,
  family: "pates",
  minutes: 10,
  batchFriendly: true,
  oven: false,
  ingredients: lines.map(([i, q]) => ({ id: i, qtyPerServing: q })),
  steps: ["test"],
});

describe("coût au paquet entier", () => {
  const pasta = ing("pates", 500, 1);
  it("on achète un paquet entier, pas 120 g", () => {
    expect(packsFor(pasta, 120)).toBe(1);
    expect(packsFor(pasta, 500)).toBe(1);
    expect(packsFor(pasta, 501)).toBe(2);
    expect(packsFor(pasta, 0)).toBe(0);
  });

  it("deux recettes qui partagent un paquet ne le paient qu'une fois", () => {
    const byId = new Map([["pates", pasta]]);
    const a = recipe("a", [["pates", 100]]);
    const b = recipe("b", [["pates", 100]]);
    const totals = computeTotals(
      [
        { recipe: a, servings: 2 },
        { recipe: b, servings: 2 },
      ],
      byId,
    );
    expect(totals.groceries).toBe(1);
  });

  it("le fond de placard est compté au prorata", () => {
    const oil = ing("huile", 1000, 3, { pantry: true, unit: "ml" });
    const totals = computeTotals(
      [{ recipe: recipe("a", [["huile", 10]]), servings: 2 }],
      new Map([["huile", oil]]),
    );
    expect(totals.groceries).toBe(0);
    expect(totals.pantry).toBeCloseTo(0.06);
  });
});
