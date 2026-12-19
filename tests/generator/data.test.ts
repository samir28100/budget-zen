import { describe, expect, it } from "vitest";
import { catalog } from "@/lib/generator/data";
import { catalogSchema, ingredientSchema } from "@/lib/generator/schema";
import { extraIngredients, householdItems } from "@/lib/generator/week-extras";
import { recipeDiet } from "@/lib/generator/filter";

const byId = new Map(catalog.ingredients.map((i) => [i.id, i]));

describe("données du générateur", () => {
  it("les JSON sont valides (schéma, ids uniques, ingrédients existants)", () => {
    expect(catalogSchema.safeParse(catalog).success).toBe(true);
  });

  it("contient au moins 60 recettes et environ 80 ingrédients", () => {
    expect(catalog.recipes.length).toBeGreaterThanOrEqual(60);
    expect(catalog.ingredients.length).toBeGreaterThanOrEqual(70);
  });

  it("tous les prix sont marqués comme estimés tant qu'ils n'ont pas été relevés", () => {
    // Quand tu remplaces un prix par un vrai relevé, passe "estimated" à false :
    // ce test vérifie seulement que chaque ingrédient a bien le champ.
    for (const i of catalog.ingredients) expect(typeof i.estimated).toBe("boolean");
  });

  it("chaque ingrédient sert dans au moins une recette (ou au profil « Sportif »)", () => {
    // Le fromage blanc n'est ajouté que par le profil « Sportif » (voir lib/nutrition).
    const used = new Set([
      "fromage-blanc",
      ...catalog.recipes.flatMap((r) => r.ingredients.map((l) => l.id)),
    ]);
    const unused = catalog.ingredients.filter((i) => !used.has(i.id)).map((i) => i.id);
    expect(unused).toEqual([]);
  });

  it("les ajouts « semaine complète » et l'hygiène ont des données valides et des prix estimés", () => {
    for (const i of [...extraIngredients, ...householdItems]) {
      expect(ingredientSchema.safeParse(i).success, i.id).toBe(true);
      expect(i.estimated, i.id).toBe(true);
      expect(byId.has(i.id), `${i.id} en double avec le catalogue`).toBe(false);
    }
    for (const h of householdItems) expect(h.weeksForOnePerson).toBeGreaterThan(0);
  });

  it("une recette avec du lardon n'est ni végétarienne ni sans porc", () => {
    const carbonara = catalog.recipes.find((r) => r.id === "pates-carbonara")!;
    expect(recipeDiet(carbonara, byId)).toMatchObject({ vegetarian: false, porkFree: false });
  });

  it("le dahl est végétarien, sans porc et sans lactose", () => {
    const dahl = catalog.recipes.find((r) => r.id === "dahl-lentilles")!;
    expect(recipeDiet(dahl, byId)).toEqual({ vegetarian: true, porkFree: true, lactoseFree: true });
  });
});

describe("recettes au four", () => {
  it("une recette qui s'enfourne est marquée « four »", () => {
    for (const r of catalog.recipes) {
      // Le gril facultatif (« si tu en as un ») ne compte pas.
      const steps = r.steps.filter((s) => !/si tu en as un/i.test(s)).join(" ");
      if (/enfourne|°C|rôtir|gril du four/i.test(steps)) expect(r.oven, r.id).toBe(true);
    }
  });

  it("il reste assez de recettes sans four", () => {
    expect(catalog.recipes.filter((r) => !r.oven).length).toBeGreaterThanOrEqual(40);
  });
});
