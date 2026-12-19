import { BUDGET_MAX, BUDGET_MIN } from "./constants";
import { profileCounts } from "./profile-counts";
import type { BreakfastType, GeneratorInput } from "./types";

const BREAKFASTS: BreakfastType[] = ["pain", "flocons", "cereales"];

/**
 * Encode les paramètres + la graine dans un code court (base 36), utilisé dans l'URL
 * /menu/[code]. Même code = même menu.
 * Bits : jours sans enfants (7) | budget-20 (7) | adultes-1 (3) | enfants (3) | repas (2) |
 * contraintes (3) | mode (1) | graine (24), puis « pas de four » (1), « gros appétit » pour tous
 * (1), magasin (1), petit frigo (1), pas de congélateur (1), adultes gros appétit (3), adultes
 * sportifs (3), semaine complète (1), petit-déjeuner (2), café (1), thé (1), jus (1), yaourt en
 * gros pot (1)
 * tout en haut. Les champs
 * ajoutés après coup sont en tête et valent 0 par défaut : les anciens codes restent valides.
 */
export function encodeInput(input: GeneratorInput): string {
  let n = BigInt(input.seed & 0xffffff);
  let shift = 24n;
  const push = (value: number, bits: bigint) => {
    n |= BigInt(value) << shift;
    shift += bits;
  };
  push(input.mode === "batch" ? 1 : 0, 1n);
  push(
    (input.constraints.vegetarian ? 1 : 0) |
      (input.constraints.porkFree ? 2 : 0) |
      (input.constraints.lactoseFree ? 4 : 0),
    3n,
  );
  push((input.meals.lunch ? 1 : 0) | (input.meals.dinner ? 2 : 0), 2n);
  push(input.children, 3n);
  push(input.adults - 1, 3n);
  push(input.budget - BUDGET_MIN, 7n);
  push(input.children > 0 ? 0b1111111 ^ (input.childrenDays ?? 0b1111111) : 0, 7n);
  push(input.constraints.noOven ? 1 : 0, 1n);
  // Tous les adultes en « gros appétit » : on garde l'ancien bit, les anciens liens restent valides.
  const p = profileCounts(input);
  const allBig = p.big === input.adults && p.sport === 0;
  push(allBig ? 1 : 0, 1n);
  push(input.store === "supermarche" ? 1 : 0, 1n);
  push(input.smallFridge ? 1 : 0, 1n);
  push(input.noFreezer ? 1 : 0, 1n);
  push(allBig ? 0 : p.big, 3n);
  push(allBig ? 0 : p.sport, 3n);
  const w = input.fullWeek;
  push(w ? 1 : 0, 1n);
  push(w ? BREAKFASTS.indexOf(w.breakfast) : 0, 2n);
  push(w?.coffee ? 1 : 0, 1n);
  push(w?.tea ? 1 : 0, 1n);
  push(w?.juice ? 1 : 0, 1n);
  push(w?.yogurtPot ? 1 : 0, 1n);
  return n.toString(36);
}

export function decodeInput(code: string): GeneratorInput | null {
  if (!/^[0-9a-z]{1,14}$/.test(code)) return null;
  let n = 0n;
  for (const ch of code) n = n * 36n + BigInt(parseInt(ch, 36));
  const take = (bits: bigint) => {
    const v = Number(n & ((1n << bits) - 1n));
    n >>= bits;
    return v;
  };
  const seed = take(24n);
  const mode = take(1n) === 1 ? "batch" : "express";
  const c = take(3n);
  const m = take(2n);
  const children = take(3n);
  const adults = take(3n) + 1;
  const budget = take(7n) + BUDGET_MIN;
  const absentDays = take(7n);
  const noOven = take(1n) === 1;
  const bigAppetite = take(1n) === 1;
  const supermarket = take(1n) === 1;
  const smallFridge = take(1n) === 1;
  const noFreezer = take(1n) === 1;
  const big = take(3n);
  const sport = take(3n);
  const fullWeek = take(1n) === 1;
  const breakfast = BREAKFASTS[take(2n)];
  const coffee = take(1n) === 1;
  const tea = take(1n) === 1;
  const juice = take(1n) === 1;
  const yogurtPot = take(1n) === 1;
  if (
    n !== 0n ||
    !breakfast ||
    big + sport > adults ||
    m === 0 ||
    absentDays === 0b1111111 ||
    budget > BUDGET_MAX ||
    adults > 6 ||
    children > 6
  )
    return null;
  const input: GeneratorInput = {
    budget,
    adults,
    children,
    meals: { lunch: (m & 1) === 1, dinner: (m & 2) === 2 },
    constraints: {
      vegetarian: (c & 1) === 1,
      porkFree: (c & 2) === 2,
      lactoseFree: (c & 4) === 4,
      ...(noOven ? { noOven } : {}),
    },
    mode,
    ...(bigAppetite ? { bigAppetite } : {}),
    ...(big || sport ? { profiles: { big, sport } } : {}),
    ...(supermarket ? { store: "supermarche" as const } : {}),
    ...(smallFridge ? { smallFridge } : {}),
    ...(noFreezer ? { noFreezer } : {}),
    ...(fullWeek
      ? { fullWeek: { breakfast, coffee, tea, juice, ...(yogurtPot ? { yogurtPot } : {}) } }
      : {}),
    ...(absentDays !== 0 ? { childrenDays: 0b1111111 ^ absentDays } : {}),
    seed,
  };
  // Une seule écriture possible par menu (pas de zéros en tête) : une seule URL par menu.
  return encodeInput(input) === code ? input : null;
}
