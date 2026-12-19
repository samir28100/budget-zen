"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import type { GeneratorSuccess, ShoppingGroup } from "@/lib/generator/types";
import { formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";

const PREFIX = "tlm-courses:";
const EVENT = "tlm-courses";
/** Secours si le stockage local est indisponible (navigation privée stricte, quota plein). */
const memory = new Map<string, string>();

function read(key: string): string {
  try {
    return window.localStorage.getItem(PREFIX + key) ?? memory.get(key) ?? "{}";
  } catch {
    return memory.get(key) ?? "{}";
  }
}

function write(key: string, value: Record<string, boolean>) {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    window.localStorage.setItem(PREFIX + key, raw);
  } catch {
    // Les cases restent cochées tant que la page est ouverte.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function parse(raw: string): Record<string, boolean> {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" ? (value as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

/**
 * La liste de courses de la semaine, à cocher au magasin. Les cases cochées sont gardées sur
 * l'appareil (stockage local) : elles restent cochées si la page se recharge.
 */
export function ShoppingChecklist({
  result,
  storageKey,
  headingLevel = "h3",
  owned = [],
  onOwnedChange,
}: {
  result: Pick<
    GeneratorSuccess,
    "shoppingList" | "pantry" | "pantryTotal" | "groceriesTotal" | "total"
  >;
  storageKey: string;
  headingLevel?: "h3" | "h4";
  /** « J'ai déjà » : ingrédients sortis de la liste, avec ce qu'ils font économiser. */
  owned?: { ingredientId: string; name: string; saving: number }[];
  /** Absent : pas de case « J'ai déjà » (ex. PDF, menus figés). */
  onOwnedChange?: (id: string, owned: boolean) => void;
}) {
  const H = headingLevel;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => "{}",
  );
  const checked = parse(raw);

  const lines = result.shoppingList.flatMap((g) => g.lines);
  const keyOf = (l: { ingredientId: string; trip?: 0 | 1 }) =>
    l.trip === 1 ? `${l.ingredientId}@2` : l.ingredientId;
  const done = lines.filter((l) => checked[keyOf(l)]).length;
  const left = lines.filter((l) => !checked[keyOf(l)]).reduce((s, l) => s + l.cost, 0);
  const twoTrips = lines.some((l) => l.trip === 1);
  const trips: { title: string | null; groups: ShoppingGroup[] }[] = twoTrips
    ? ([0, 1] as const).map((trip) => ({
        title:
          trip === 0
            ? "Courses 1 · début de semaine (lundi) : le placard et les produits frais jusqu'à mercredi"
            : "Courses 2 · milieu de semaine (jeudi) : les produits frais de jeudi à dimanche",
        groups: result.shoppingList
          .map((g) => {
            const gl = g.lines.filter((l) => (l.trip ?? 0) === trip);
            return {
              ...g,
              lines: gl,
              subtotal: Math.round(gl.reduce((s, l) => s + l.cost, 0) * 100) / 100,
            };
          })
          .filter((g) => g.lines.length > 0),
      }))
    : [{ title: null, groups: result.shoppingList }];

  function toggle(key: string) {
    write(storageKey, { ...checked, [key]: !checked[key] });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-zen-ink text-sm font-semibold sm:text-base">
          {done} / {lines.length} articles dans le panier
          {done > 0 && done < lines.length && (
            <span className="text-zen-gray font-normal"> · reste {formatEuros(left)}</span>
          )}
        </p>
        {done > 0 && (
          <button
            type="button"
            onClick={() => write(storageKey, {})}
            className="text-zen-green-dark min-h-11 text-sm font-semibold underline underline-offset-3"
          >
            Tout décocher
          </button>
        )}
      </div>
      <div
        className="bg-zen-mint mt-2 h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-label="Articles dans le panier"
        aria-valuemin={0}
        aria-valuemax={lines.length}
        aria-valuenow={done}
      >
        <div
          className="bg-zen-green h-full rounded-full transition-[width] motion-reduce:transition-none"
          style={{ width: `${lines.length ? (done / lines.length) * 100 : 0}%` }}
        />
      </div>

      {trips.map((trip, t) => (
        <div key={t} className="mt-5">
          {trip.title && (
            <p className="bg-zen-cream text-zen-ink mb-4 rounded-xl px-4 py-3 text-[15px] font-bold">
              {trip.title}{" "}
              <span className="font-normal whitespace-nowrap">
                · {formatEuros(trip.groups.reduce((s, g) => s + g.subtotal, 0))}
              </span>
            </p>
          )}
          <div className="gap-5 md:columns-2 xl:columns-3">
            {trip.groups.map((group) => (
              <section
                key={group.aisle}
                aria-labelledby={`rayon-${group.aisle}-${t}`}
                className="border-border mb-5 break-inside-avoid overflow-hidden rounded-2xl border bg-white"
              >
                <div className="bg-zen-mint flex items-baseline justify-between gap-3 px-4 py-3">
                  <H id={`rayon-${group.aisle}-${t}`} className="text-base">
                    {group.label}
                  </H>
                  <span className="text-zen-green-dark text-sm font-bold">
                    {formatEuros(group.subtotal)}
                  </span>
                </div>
                <ul>
                  {group.lines.map((l) => {
                    const key = keyOf(l);
                    const on = !!checked[key];
                    const canOwn = onOwnedChange && l.aisle !== "droguerie-hygiene";
                    return (
                      <li
                        key={key}
                        className="border-border/70 flex items-stretch border-t first:border-t-0"
                      >
                        <label
                          className={`flex min-h-14 flex-1 cursor-pointer items-center gap-3 px-4 py-2 ${on ? "bg-muted" : ""}`}
                        >
                          <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={on}
                            onChange={() => toggle(key)}
                          />
                          <span
                            aria-hidden
                            className={`peer-focus-visible:outline-zen-green flex size-6 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${on ? "border-zen-green bg-zen-green text-white" : "border-[#8a9a93] bg-white"}`}
                          >
                            {on && <Check className="size-4" strokeWidth={3.4} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block font-semibold ${on ? "text-zen-gray line-through" : "text-zen-ink"}`}
                            >
                              {l.name}
                            </span>
                            <span className="text-zen-gray block text-sm">
                              {formatQuantity(l.needed, l.unit)} pour la semaine · {l.packs} ×{" "}
                              {l.packLabel}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 font-bold ${on ? "text-zen-gray" : "text-zen-ink"}`}
                          >
                            {formatEuros(l.cost)}
                          </span>
                        </label>
                        {canOwn && (
                          <button
                            type="button"
                            onClick={() => onOwnedChange(l.ingredientId, true)}
                            className="text-zen-green-dark hover:bg-zen-mint/60 border-border/70 w-16 shrink-0 border-l px-1 text-xs leading-tight font-semibold"
                            aria-label={`J'ai déjà : ${l.name} (le retirer de la liste)`}
                          >
                            J&apos;ai déjà
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-5 gap-5 md:columns-2 xl:columns-3">
        {result.pantry.length > 0 && (
          <section
            aria-labelledby="placard"
            className="bg-zen-cream mb-5 break-inside-avoid rounded-2xl p-4"
          >
            <div className="flex items-baseline justify-between gap-3">
              <H id="placard" className="text-base">
                À vérifier dans tes placards
              </H>
              <span className="text-sm font-bold">{formatEuros(result.pantryTotal)}</span>
            </div>
            <p className="text-zen-ink mt-1 text-sm">
              On compte seulement ce que tu utilises cette semaine. Rachète-les s'il n'y en a plus.
              {onOwnedChange && " Coche ce que tu as déjà : ça sort du total."}
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {result.pantry.map((l) => (
                <li key={l.ingredientId} className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    {onOwnedChange ? (
                      <label className="flex min-h-9 cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          className="accent-zen-green size-4 shrink-0"
                          checked={false}
                          onChange={() => onOwnedChange(l.ingredientId, true)}
                          aria-label={`J'ai déjà : ${l.name}`}
                        />
                        <span>
                          {l.name}{" "}
                          <span className="text-zen-ink/70">
                            ({formatQuantity(l.needed, l.unit)})
                          </span>
                        </span>
                      </label>
                    ) : (
                      <>
                        {l.name}{" "}
                        <span className="text-zen-ink/70">
                          ({formatQuantity(l.needed, l.unit)})
                        </span>
                      </>
                    )}
                  </span>
                  <span className="shrink-0 font-medium whitespace-nowrap">
                    {formatEuros(l.cost)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {onOwnedChange && owned.length > 0 && (
          <section
            aria-labelledby="deja"
            className="border-border mb-5 break-inside-avoid rounded-2xl border border-dashed p-4"
          >
            <H id="deja" className="text-base">
              Déjà chez toi
            </H>
            <p className="text-zen-ink mt-1 text-sm">
              Sortis de la liste et du total. C&apos;est gardé sur ton appareil pour tes prochains
              menus.
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {owned.map((o) => (
                <li key={o.ingredientId}>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      className="accent-zen-green size-4 shrink-0"
                      checked
                      onChange={() => onOwnedChange(o.ingredientId, false)}
                    />
                    <span className="flex-1">{o.name}</span>
                    {o.saving > 0 && (
                      <span className="text-zen-gray whitespace-nowrap">
                        −{formatEuros(o.saving)}
                      </span>
                    )}
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="bg-zen-green-dark flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-2xl px-5 py-4 text-white">
        <span className="text-sm text-white/85">
          Courses {formatEuros(result.groceriesTotal)} + placards {formatEuros(result.pantryTotal)}
        </span>
        <span className="text-xl font-bold">Total estimé {formatEuros(result.total)}</span>
      </div>
    </div>
  );
}
