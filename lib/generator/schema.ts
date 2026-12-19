/** Schémas de validation des données : utilisés par les tests (npm test) pour vérifier les JSON. */
import { z } from "zod";
import { AISLES, FAMILIES } from "./types";

export const ingredientSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  aisle: z.enum(AISLES),
  unit: z.enum(["g", "ml", "piece"]),
  pack: z.object({ size: z.number().positive(), label: z.string().min(1) }),
  price: z.number().positive(),
  estimated: z.boolean(),
  priceDate: z.string().regex(/^\d{4}-\d{2}$/),
  store: z.string().min(1),
  pantry: z.boolean().optional(),
  diet: z.object({ vegetarian: z.boolean(), porkFree: z.boolean(), lactoseFree: z.boolean() }),
});

export const recipeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  family: z.enum(FAMILIES),
  minutes: z.number().int().positive(),
  batchFriendly: z.boolean(),
  /** true si la recette demande un four (gratin, quiche, rôti…). */
  oven: z.boolean(),
  /** Repas de fête : proposé seulement les jours de fête, jamais dans une semaine normale. */
  festive: z.boolean().optional(),
  ingredients: z.array(z.object({ id: z.string(), qtyPerServing: z.number().positive() })).min(1),
  steps: z.array(z.string().min(1)).min(1),
});

export const catalogSchema = z
  .object({ ingredients: z.array(ingredientSchema), recipes: z.array(recipeSchema) })
  .superRefine((catalog, ctx) => {
    const ids = new Set<string>();
    for (const i of catalog.ingredients) {
      if (ids.has(i.id))
        ctx.addIssue({ code: "custom", message: `Ingrédient en double : ${i.id}` });
      ids.add(i.id);
    }
    const recipeIds = new Set<string>();
    for (const r of catalog.recipes) {
      if (recipeIds.has(r.id))
        ctx.addIssue({ code: "custom", message: `Recette en double : ${r.id}` });
      recipeIds.add(r.id);
      for (const line of r.ingredients) {
        if (!ids.has(line.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Recette ${r.id} : ingrédient inconnu « ${line.id} »`,
          });
        }
      }
    }
  });
