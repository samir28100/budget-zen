"use client";

import { ChevronDown } from "lucide-react";
import type { FullWeekOptions, GeneratorInput, StoreType } from "@/lib/generator/types";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioTile } from "@/components/ui/radio-group";

// Copie légère des réglages par défaut (le module week-extras, plus lourd, n'est chargé qu'au calcul).
const DEFAULT_FULL_WEEK: FullWeekOptions = {
  breakfast: "pain",
  coffee: true,
  tea: false,
  juice: false,
};
const BREAKFASTS: [FullWeekOptions["breakfast"], string][] = [
  ["pain", "Pain, beurre ou confiture"],
  ["flocons", "Flocons d'avoine et lait"],
  ["cereales", "Céréales et lait"],
];

interface Props {
  input: GeneratorInput;
  update: (patch: Partial<GeneratorInput>) => void;
  hygiene: boolean;
  onHygieneChange: (open: boolean) => void;
}

function Option({
  id,
  checked,
  onChange,
  label,
  help,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  help: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
        aria-describedby={`${id}-aide`}
        className="mt-0.5"
      />
      <div>
        <Label htmlFor={id} className="font-semibold">
          {label}
        </Label>
        <p id={`${id}-aide`} className="text-zen-ink text-xs">
          {help}
        </p>
      </div>
    </div>
  );
}

/** « Plus d'options », replié par défaut pour garder un formulaire simple. */
export function MoreOptions({ input, update, hygiene, onHygieneChange }: Props) {
  const w = input.fullWeek;
  const setWeek = (patch: Partial<FullWeekOptions>) =>
    update({ fullWeek: { ...(w ?? DEFAULT_FULL_WEEK), ...patch } });

  return (
    <details className="border-input group rounded-xl border">
      <summary className="text-zen-green-dark flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-bold">
        Plus d&apos;options
        <span className="text-zen-ink flex items-center gap-1 text-xs font-normal">
          <span className="hidden sm:inline">semaine complète, hygiène, petit frigo, magasin</span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </span>
      </summary>
      <div className="space-y-5 border-t px-4 pt-4 pb-5">
        <div>
          <Option
            id="semaine-complete-option"
            checked={!!w}
            onChange={(v) => update({ fullWeek: v ? DEFAULT_FULL_WEEK : undefined })}
            label="Semaine complète"
            help="Ajoute petits-déjeuners, pain, laitages, un goûter par jour, café ou thé, chacun avec son coût."
          />
          {w && (
            <div className="mt-3 ml-7 space-y-3">
              <RadioGroup
                value={w.breakfast}
                onValueChange={(b) => setWeek({ breakfast: b as FullWeekOptions["breakfast"] })}
                className="grid-cols-1 sm:grid-cols-3"
                aria-label="Petit-déjeuner"
              >
                {BREAKFASTS.map(([value, label]) => (
                  <RadioTile key={value} value={value} className="min-h-10 py-2 text-xs">
                    {label}
                  </RadioTile>
                ))}
              </RadioGroup>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {(
                  [
                    ["coffee", "Café"],
                    ["tea", "Thé"],
                    ["juice", "Jus de fruits"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-2">
                    <Checkbox
                      id={`sc-${key}`}
                      checked={w[key]}
                      onCheckedChange={(v) => setWeek({ [key]: v === true })}
                    />
                    <Label htmlFor={`sc-${key}`} className="font-medium">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Option
          id="hygiene-option"
          checked={hygiene}
          onChange={onHygieneChange}
          label="Hygiène et ménage"
          help="Dentifrice, lessive, papier toilette… Tu coches ce qui manque cette semaine, sous le menu."
        />

        <div>
          <Option
            id="petit-frigo"
            checked={!!input.smallFridge}
            onChange={(v) =>
              update({ smallFridge: v || undefined, ...(v ? {} : { noFreezer: undefined }) })
            }
            label="Petit frigo / peu de place"
            help="2 repas par session de cuisine, courses en 2 fois, plus de produits de placard."
          />
          {input.smallFridge && (
            <div className="mt-3 ml-7">
              <Option
                id="pas-de-congelateur"
                checked={!!input.noFreezer}
                onChange={(v) => update({ noFreezer: v || undefined })}
                label="Pas de congélateur"
                help="Aucun surgelé, aucun plat à congeler."
              />
            </div>
          )}
        </div>

        <fieldset>
          <legend className="text-zen-green-dark mb-2 text-sm font-bold">Type de magasin</legend>
          <RadioGroup
            value={input.store ?? "discount"}
            onValueChange={(v) =>
              update({ store: v === "supermarche" ? (v as StoreType) : undefined })
            }
            className="grid-cols-2"
            aria-label="Type de magasin"
          >
            <RadioTile value="discount" className="min-h-11 py-2">
              Discount
            </RadioTile>
            <RadioTile value="supermarche" className="min-h-11 py-2">
              Supermarché classique
            </RadioTile>
          </RadioGroup>
          <p className="text-zen-ink mt-1.5 text-xs">
            Prix moyens estimés. En supermarché classique, on ajoute un écart moyen d&apos;environ
            8,5 %, sans prix par enseigne.
          </p>
        </fieldset>
      </div>
    </details>
  );
}
