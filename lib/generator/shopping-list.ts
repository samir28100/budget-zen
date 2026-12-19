import { packsFor, secondTripShare, usageCost } from "./cost";
import {
  AISLES,
  AISLE_LABELS,
  type Ingredient,
  type ShoppingGroup,
  type ShoppingLine,
} from "./types";

/**
 * Liste de courses rangée par rayon. Avec `secondTrip` (petit frigo), les produits frais du
 * milieu de semaine forment des lignes à part (`trip: 1`), achetées en paquets entiers.
 */
export function buildShoppingList(
  needs: Map<string, number>,
  byId: Map<string, Ingredient>,
  secondTrip?: Map<string, number>,
): { groups: ShoppingGroup[]; pantry: ShoppingLine[] } {
  const lines: ShoppingLine[] = [];
  const push = (id: string, needed: number, trip?: 0 | 1) => {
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
      ...(trip !== undefined ? { trip } : {}),
    });
  };
  for (const [id, needed] of needs) {
    if (needed <= 0) continue;
    const ing = byId.get(id)!;
    if (!secondTrip) {
      push(id, needed);
      continue;
    }
    const later = secondTripShare(ing, needed, secondTrip.get(id) ?? 0);
    if (needed - later > 1e-9) push(id, needed - later, 0);
    if (later > 1e-9) push(id, later, 1);
  }
  lines.sort((a, b) => a.name.localeCompare(b.name, "fr") || (a.trip ?? 0) - (b.trip ?? 0));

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
