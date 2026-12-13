"use client";

import { cn } from "@/lib/utils";

const DAYS = [
  { short: "L", long: "Lundi" },
  { short: "M", long: "Mardi" },
  { short: "M", long: "Mercredi" },
  { short: "J", long: "Jeudi" },
  { short: "V", long: "Vendredi" },
  { short: "S", long: "Samedi" },
  { short: "D", long: "Dimanche" },
];
const ALL = 0b1111111;
const WEEKEND = 0b1100000;

interface Props {
  /** Masque des jours (bit 0 = lundi). undefined = toute la semaine. */
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

/** Garde alternée : choix des jours où les enfants mangent à la maison. */
export function ChildrenDays({ value, onChange }: Props) {
  const mask = value ?? ALL;
  const partial = mask !== ALL;

  const tile = (active: boolean) =>
    cn(
      "flex min-h-11 items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      active
        ? "border-primary bg-zen-mint text-zen-green-dark"
        : "border-input bg-white text-zen-ink hover:bg-zen-mint/40",
    );

  return (
    <fieldset className="bg-zen-mint/40 rounded-xl p-3">
      <legend className="sr-only">Jours où les enfants sont là</legend>
      <p className="text-zen-ink mb-2 text-sm font-semibold" aria-hidden>
        Les enfants sont là…
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={!partial}
          onClick={() => onChange(undefined)}
          className={tile(!partial)}
        >
          Toute la semaine
        </button>
        <button
          type="button"
          aria-pressed={partial}
          onClick={() => onChange(partial ? mask : WEEKEND)}
          className={tile(partial)}
        >
          Certains jours
        </button>
      </div>
      {partial && (
        <div className="mt-3">
          <p id="jours-enfants" className="text-zen-ink mb-2 text-xs">
            Garde alternée : touche les jours où ils mangent avec toi.
          </p>
          <ul aria-labelledby="jours-enfants" className="grid grid-cols-7 gap-1.5">
            {DAYS.map((d, i) => {
              const on = ((mask >> i) & 1) === 1;
              const next = mask ^ (1 << i);
              return (
                <li key={d.long}>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={d.long}
                    // Au moins un jour reste sélectionné.
                    onClick={() => next !== 0 && onChange(next === ALL ? undefined : next)}
                    className={cn(
                      "focus-visible:outline-ring flex size-full min-h-11 items-center justify-center rounded-lg border text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                      on
                        ? "border-primary bg-primary text-white"
                        : "border-input text-zen-ink hover:bg-zen-mint/60 bg-white",
                    )}
                  >
                    {d.short}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </fieldset>
  );
}
