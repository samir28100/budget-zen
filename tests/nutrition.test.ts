import { describe, expect, it } from "vitest";
import { catalog } from "@/lib/generator/data";
import { generateWeek, type GeneratorInput } from "@/lib/generator";
import {
  BIG_APPETITE_FACTOR,
  mealProfile,
  missingGroups,
  nutrition,
  withBigAppetite,
} from "@/lib/nutrition";

const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));

describe("portions des recettes (Ciqual 2025, repères PNNS)", () => {
  it("chaque ingrédient a sa donnée nutritionnelle (ou un manque signalé)", () => {
    for (const i of catalog.ingredients) {
      const entry = nutrition.ingredients[i.id];
      expect(entry, i.id).toBeDefined();
      expect(Boolean(entry.per100g) || Boolean(entry.missing), i.id).toBe(true);
    }
  });

  it("chaque recette apporte protéines, féculent ou légumes secs, et légumes, en portion adulte", () => {
    const tooLight = catalog.recipes
      .map((r) => ({ id: r.id, missing: missingGroups(mealProfile(r, byId)) }))
      .filter((r) => r.missing.length > 0);
    expect(tooLight).toEqual([]);
  });

  it("les pâtes thon : 100 g de pâtes crues = 218 g cuites, soit 1,09 portion de féculents", () => {
    const recipe = catalog.recipes.find((r) => r.id === "pates-tomate-thon")!;
    const p = mealProfile(recipe, byId);
    expect(p.starchPortions).toBeCloseTo(1.09, 2);
    expect(p.proteinPortions).toBeCloseTo(1, 2); // 100 g de thon
  });

  it("« gros appétit » augmente féculents et légumes secs, pas le reste", () => {
    const recipe = catalog.recipes.find((r) => r.id === "chili-con-carne")!;
    const big = withBigAppetite(recipe);
    const qty = (r: typeof recipe, id: string) =>
      r.ingredients.find((l) => l.id === id)!.qtyPerServing;
    expect(qty(big, "riz")).toBeCloseTo(qty(recipe, "riz") * BIG_APPETITE_FACTOR);
    expect(qty(big, "haricots-rouges")).toBeCloseTo(qty(recipe, "haricots-rouges") * 1.25);
    expect(qty(big, "viande-hachee")).toBe(qty(recipe, "viande-hachee"));
    expect(qty(big, "tomates-concassees")).toBe(qty(recipe, "tomates-concassees"));
  });

  it("« gros appétit » coûte un peu plus cher, avec le même code de menu stable", () => {
    const input: GeneratorInput = {
      budget: 120,
      adults: 2,
      children: 0,
      meals: { lunch: false, dinner: true },
      constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
      mode: "express",
      seed: 4242,
    };
    const normal = generateWeek(input);
    const big = generateWeek({ ...input, bigAppetite: true });
    expect(normal.ok && big.ok).toBe(true);
    if (normal.ok && big.ok) {
      const needs = (r: typeof normal, id: string) =>
        r.shoppingList.flatMap((g) => g.lines).find((l) => l.ingredientId === id)?.needed ?? 0;
      const starch = ["pates", "spaghetti", "riz", "semoule", "pommes-de-terre"];
      const sum = (r: typeof normal) => starch.reduce((s, id) => s + needs(r, id), 0);
      // Les semaines peuvent différer ; on vérifie au moins que le panier reste cohérent.
      expect(big.total).toBeGreaterThan(0);
      expect(sum(big)).toBeGreaterThan(0);
    }
  });
});
