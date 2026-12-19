"use client";

import { Info } from "lucide-react";
import type { FullWeekOptions, GeneratorInput } from "@/lib/generator/types";
import {
  BREAKFAST_LABELS,
  DEFAULT_FULL_WEEK,
  householdItems,
  householdPeople,
  smoothedWeekly,
  type WeekView,
} from "@/lib/generator/week-extras";
import { pricedIngredient } from "@/lib/generator/stores";
import { formatEuros } from "@/lib/utils";

interface Props {
  input: GeneratorInput;
  view: WeekView;
  fullWeek: FullWeekOptions | undefined;
  onFullWeekChange: (next: FullWeekOptions | undefined) => void;
  hygiene: string[];
  onHygieneChange: (next: string[]) => void;
  /** Ouvre le bloc hygiène dès l'arrivée (option cochée dans le formulaire). */
  hygieneOpen?: boolean;
  headingLevel: "h3" | "h4";
}

const chip =
  "has-[:checked]:border-primary has-[:checked]:bg-zen-mint border-input flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm font-semibold";

/** « Ta semaine complète » et « À racheter quand c'est fini », sous le planning. */
export function WeekExtrasPanel({
  input,
  view,
  fullWeek,
  onFullWeekChange,
  hygiene,
  onHygieneChange,
  hygieneOpen,
  headingLevel: H,
}: Props) {
  const people = householdPeople(input);
  const set = (patch: Partial<FullWeekOptions>) =>
    onFullWeekChange({ ...(fullWeek ?? DEFAULT_FULL_WEEK), ...patch });

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Semaine complète */}
      <section
        aria-labelledby="semaine-complete"
        className="border-border rounded-[1.5rem] border bg-white p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <H id="semaine-complete" className="text-xl">
              Ta semaine complète
            </H>
            <p className="text-zen-ink mt-1 text-[15px]">
              Petits-déjeuners, pain, laitages, goûters et boissons, en plus des repas.
            </p>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              className="accent-zen-green size-5"
              checked={!!fullWeek}
              onChange={(e) => onFullWeekChange(e.target.checked ? DEFAULT_FULL_WEEK : undefined)}
            />
            Ajouter
          </label>
        </div>

        {fullWeek && (
          <>
            <fieldset className="mt-4">
              <legend className="text-zen-green-dark mb-2 text-sm font-bold">Petit-déjeuner</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {(Object.keys(BREAKFAST_LABELS) as FullWeekOptions["breakfast"][]).map((b) => (
                  <label key={b} className={chip}>
                    <input
                      type="radio"
                      name="petit-dejeuner"
                      className="accent-zen-green"
                      checked={fullWeek.breakfast === b}
                      onChange={() => set({ breakfast: b })}
                    />
                    {BREAKFAST_LABELS[b]}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-3">
              <legend className="text-zen-green-dark mb-2 text-sm font-bold">Boissons</legend>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["coffee", "Café"],
                    ["tea", "Thé"],
                    ["juice", "Jus de fruits"],
                    ["yogurtPot", "Yaourt en gros pot"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className={chip}>
                    <input
                      type="checkbox"
                      className="accent-zen-green"
                      checked={!!fullWeek[key]}
                      onChange={(e) => set({ [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <ul className="mt-4">
              {view.extras.map((e) => (
                <li
                  key={e.key}
                  className="border-border/70 flex items-baseline justify-between gap-3 border-t py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold">{e.label}</span>
                    <span className="text-zen-gray block text-sm">{e.detail}</span>
                  </span>
                  <span className="shrink-0 font-bold">{formatEuros(e.cost)}</span>
                </li>
              ))}
              <li className="border-border flex items-baseline justify-between gap-3 border-t-2 pt-2.5">
                <span className="font-bold">En plus des repas</span>
                <span className="text-lg font-bold">{formatEuros(view.extrasTotal)}</span>
              </li>
            </ul>
            {input.constraints.lactoseFree && (
              <p className="text-zen-gray mt-2 text-sm">
                Sans lactose : les laitages ne sont pas ajoutés, choisis tes produits.
              </p>
            )}
            <p className="text-zen-gray mt-3 flex items-start gap-2 text-xs">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                Laitages, fruits et jus suivent les repères du PNNS (2 produits laitiers par jour, 3
                pour un enfant ; au plus un verre de jus). Les autres quantités sont des
                estimations. Si un paquet sert déjà aux recettes (lait, beurre…), on ne compte que
                ce qu&apos;il faut en plus.
              </span>
            </p>
          </>
        )}
      </section>

      {/* Hygiène et ménage */}
      <details
        open={hygieneOpen || hygiene.length > 0}
        className="border-border group rounded-[1.5rem] border bg-white p-5 sm:p-6"
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4">
          <span>
            <H className="text-xl">À racheter quand c&apos;est fini</H>
            <span className="text-zen-ink mt-1 block text-[15px]">
              Hygiène et ménage : coche seulement ce qui manque cette semaine.
            </span>
          </span>
          <span
            aria-hidden
            className="text-zen-green-dark mt-1 shrink-0 text-sm font-bold group-open:hidden"
          >
            Ouvrir
          </span>
        </summary>
        <ul className="mt-3">
          {householdItems.map((h) => {
            const priced = pricedIngredient(h, input.store);
            const on = hygiene.includes(h.id);
            return (
              <li key={h.id} className="border-border/70 border-t">
                <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5">
                  <input
                    type="checkbox"
                    className="accent-zen-green size-5 shrink-0"
                    checked={on}
                    onChange={() =>
                      onHygieneChange(on ? hygiene.filter((x) => x !== h.id) : [...hygiene, h.id])
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{h.name}</span>
                    <span className="text-zen-gray block text-sm">
                      {h.pack.label} · environ{" "}
                      {formatEuros(smoothedWeekly(h, people, priced.price))} par semaine
                    </span>
                  </span>
                  <span className="shrink-0 font-bold">{formatEuros(priced.price)}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <div className="bg-zen-cream mt-3 rounded-xl p-3 text-sm">
          <p className="flex justify-between gap-3 font-bold">
            <span>Ajouté cette semaine</span>
            <span>{formatEuros(view.hygieneTotal)}</span>
          </p>
          <p className="mt-1 flex justify-between gap-3">
            <span>
              Coût moyen lissé du poste, pour {people} personne{people > 1 ? "s" : ""}
            </span>
            <span className="font-bold whitespace-nowrap">
              {formatEuros(view.hygieneSmoothedWeekly)} / semaine
            </span>
          </p>
          <p className="text-zen-ink mt-1">
            Soit environ {formatEuros((view.hygieneSmoothedWeekly * 52) / 12, 0)} par mois, à
            prévoir dans ton budget.
          </p>
        </div>
        <p className="text-zen-gray mt-3 flex items-start gap-2 text-xs">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            Estimations moyennes : prix moyens estimés, et durée d&apos;un produit estimée pour une
            personne, divisée par le nombre de personnes du foyer. Le coût lissé, c&apos;est le prix
            divisé par cette durée.
          </span>
        </p>
      </details>
    </div>
  );
}
