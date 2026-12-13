import { packsFor, usageCost } from "./cost";
import {
  AISLES,
  AISLE_LABELS,
  type Ingredient,
  type ShoppingGroup,
  type ShoppingLine,
} from "./types";

export function buildShoppingList(
  needs: Map<string, number>,
  byId: Map<string, Ingredient>,
): { groups: ShoppingGroup[]; pantry: ShoppingLine[] } {
  const lines: ShoppingLine[] = [];
  for (const [id, needed] of needs) {
    const ing = byId.get(id)!;
    const pantry = Boolean(ing.pantry);
    const packs = pantry ? 0 : packsFor(ing, needed);
    lines.push({
      ingredientId: id,
      name: ing.name,
      aisle: ing.aisle,
      unit: ing.unit,
      needed: Math.round(needed * 10) / 10,
      packs,
      packLabel: ing.pack.label,
      cost: round2(pantry ? usageCost(ing, needed) : packs * ing.price),
      pantry,
    });
  }
  lines.sort((a, b) => a.name.localeCompare(b.name, "fr"));

  const groups: ShoppingGroup[] = AISLES.map((aisle) => {
    const groupLines = lines.filter((l) => !l.pantry && l.aisle === aisle);
    return {
      aisle,
      label: AISLE_LABELS[aisle],
      lines: groupLines,
      subtotal: round2(groupLines.reduce((s, l) => s + l.cost, 0)),
    };
  }).filter((g) => g.lines.length > 0);

  return { groups, pantry: lines.filter((l) => l.pantry) };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
