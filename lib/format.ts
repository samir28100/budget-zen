import type { Unit } from "@/lib/generator/types";

const nf = (max: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: max });

/** 350 g, 1,2 kg, 35 cl, 1,5 L, 3 pièces… */
export function formatQuantity(value: number, unit: Unit): string {
  if (unit === "g") {
    if (value >= 1000) return `${nf(2).format(value / 1000)} kg`;
    return `${nf(0).format(Math.max(1, Math.round(value)))} g`;
  }
  if (unit === "ml") {
    if (value >= 1000) return `${nf(2).format(value / 1000)} L`;
    if (value >= 100) return `${nf(1).format(value / 10)} cl`;
    return `${nf(0).format(Math.max(1, Math.round(value)))} ml`;
  }
  const rounded = Math.round(value * 4) / 4;
  return `${nf(2).format(rounded || 0.25)}`;
}

export function formatServings(n: number): string {
  return `${nf(1).format(n)} portion${n > 1 ? "s" : ""}`;
}

export function formatPeople(adults: number, children: number): string {
  const a = `${adults} adulte${adults > 1 ? "s" : ""}`;
  return children > 0 ? `${a} et ${children} enfant${children > 1 ? "s" : ""}` : a;
}
