"use client";

import { ModeTabs } from "@/components/generator/mode-tabs";
import dynamic from "next/dynamic";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, CalendarCheck, RefreshCw } from "lucide-react";
import { EOM_DAYS_MAX, EOM_MONEY_MAX } from "@/lib/generator/end-of-month-config";
import type { EndOfMonthInput, EndOfMonthResult } from "@/lib/generator/end-of-month";
import { randomSeed } from "@/lib/generator/random";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Stepper } from "@/components/generator/stepper";
import { cn } from "@/lib/utils";
import { PaydayShortfall } from "./payday-shortfall";
import { countMenu } from "@/app/actions/count-menu";

// L'algorithme et les données ne sont chargés qu'au premier usage.
const loadPlanner = () => import("@/lib/generator/end-of-month");
const PaydayResult = dynamic(() => import("./payday-result").then((m) => m.PaydayResult));

export interface HomeItemGroup {
  label: string;
  items: { id: string; name: string }[];
}

const DEFAULT_INPUT: EndOfMonthInput = {
  money: 47,
  reserve: 0,
  days: 10,
  adults: 1,
  children: 0,
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  owned: [],
  pantryOwned: true,
  seed: 0,
};

const CONSTRAINTS = [
  { key: "vegetarian", label: "Végétarien" },
  { key: "porkFree", label: "Sans porc" },
  { key: "lactoseFree", label: "Sans lactose" },
  { key: "noOven", label: "Pas de four" },
] as const;

/** Lit un montant saisi : entier positif, plafonné. */
function parseEuros(value: string): number {
  const n = Math.floor(Number(value.replace(",", ".").replace(/\s/g, "")));
  return Number.isFinite(n) ? Math.min(EOM_MONEY_MAX, Math.max(0, n)) : 0;
}

export function EndOfMonthPlanner({
  homeItems,
  intro,
}: {
  homeItems: HomeItemGroup[];
  /** Titre et accroche, à côté du formulaire. */
  intro: ReactNode;
}) {
  const [input, setInput] = useState<EndOfMonthInput>(DEFAULT_INPUT);
  const [moneyText, setMoneyText] = useState(String(DEFAULT_INPUT.money));
  const [reserveText, setReserveText] = useState("");
  const [result, setResult] = useState<EndOfMonthResult | null>(null);
  const [pending, setPending] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<EndOfMonthInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const noMeal = !input.meals.lunch && !input.meals.dinner;
  const reserveTooHigh = input.reserve > input.money;
  const owned = new Set(input.owned);

  function toggleOwned(id: string) {
    const next = new Set(owned);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update({ owned: [...next] });
  }

  async function run(next: EndOfMonthInput) {
    setPending(true);
    setLoadError(false);
    try {
      const { planUntilPayday } = await loadPlanner();
      setInput(next);
      setMoneyText(String(next.money));
      setReserveText(next.reserve ? String(next.reserve) : "");
      const plan = planUntilPayday(next);
      setResult(plan);
      // Compteur public : un plan réellement composé = +1 (sans cookie ni donnée perso).
      if (plan.ok) void countMenu("fin-de-mois", next.seed.toString(36)).catch(() => {});
    } catch (error) {
      console.error("[fin de mois]", error);
      setLoadError(true);
      return;
    } finally {
      setPending(false);
    }
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      resultRef.current?.focus({ preventScroll: true });
    }, 50);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (noMeal || reserveTooHigh) return;
    run({ ...input, seed: randomSeed() });
  }

  return (
    <>
      <section className="bg-zen-mint">
        <div className="container-zen grid gap-6 py-6 sm:gap-8 sm:py-12 lg:py-16 xl:grid-cols-[1fr_1.15fr] xl:gap-12">
          <div className="xl:pt-6">{intro}</div>
          <div>
            <ModeTabs active="fin-de-mois" className="mb-4" />
            <form
              onSubmit={onSubmit}
              className="border-border shadow-lift space-y-7 rounded-2xl border bg-white p-5 sm:p-7"
              aria-label="Plan jusqu'à la paie"
              onFocus={() => void loadPlanner()}
              onPointerEnter={() => void loadPlanner()}
            >
              {/* Argent */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="argent">Il te reste combien sur ton compte ?</Label>
                  <div className="relative mt-2">
                    <Input
                      id="argent"
                      inputMode="numeric"
                      autoComplete="off"
                      value={moneyText}
                      onChange={(e) => {
                        setMoneyText(e.target.value);
                        update({ money: parseEuros(e.target.value) });
                      }}
                      className="pr-10 text-2xl font-extrabold placeholder:font-normal"
                    />
                    <span className="text-zen-gray absolute top-1/2 right-4 -translate-y-1/2 font-bold">
                      €
                    </span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="reserve">Dont déjà prévu ailleurs</Label>
                  <div className="relative mt-2">
                    <Input
                      id="reserve"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="0"
                      aria-describedby="reserve-aide"
                      aria-invalid={reserveTooHigh || undefined}
                      value={reserveText}
                      onChange={(e) => {
                        setReserveText(e.target.value);
                        update({ reserve: parseEuros(e.target.value) });
                      }}
                      className="pr-10 text-2xl font-extrabold placeholder:font-normal"
                    />
                    <span className="text-zen-gray absolute top-1/2 right-4 -translate-y-1/2 font-bold">
                      €
                    </span>
                  </div>
                  <p id="reserve-aide" className="text-zen-gray mt-1.5 text-xs">
                    Prélèvements pas encore passés, essence, transport, facture…
                  </p>
                </div>
                {reserveTooHigh && (
                  <p role="alert" className="text-destructive text-sm font-semibold sm:col-span-2">
                    Ce qui est déjà prévu dépasse ce qu'il te reste.
                  </p>
                )}
              </div>

              {/* Jours */}
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <Label htmlFor="jours">Ta paie tombe dans</Label>
                  <output htmlFor="jours" className="text-zen-green-dark text-2xl font-extrabold">
                    {input.days} jour{input.days > 1 ? "s" : ""}
                  </output>
                </div>
                <Slider
                  id="jours"
                  aria-label="Nombre de jours avant la paie"
                  min={1}
                  max={EOM_DAYS_MAX}
                  step={1}
                  value={[input.days]}
                  onValueChange={([days]) => update({ days })}
                  className="mt-2"
                />
              </div>

              {/* Personnes */}
              <fieldset className="space-y-3">
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">
                  Vous êtes combien ?
                </legend>
                <Stepper
                  id="eom-adultes"
                  label="Adultes"
                  value={input.adults}
                  min={1}
                  max={6}
                  onChange={(adults) => update({ adults })}
                />
                <Stepper
                  id="eom-enfants"
                  label="Enfants"
                  value={input.children}
                  min={0}
                  max={6}
                  onChange={(children) => update({ children })}
                />
              </fieldset>

              {/* Repas */}
              <fieldset>
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">
                  Repas à prévoir
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(["lunch", "dinner"] as const).map((meal) => (
                    <label
                      key={meal}
                      className="border-input has-[button[data-state=checked]]:border-primary has-[button[data-state=checked]]:bg-zen-mint flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border bg-white px-4 py-2 text-sm font-semibold"
                    >
                      <Checkbox
                        checked={input.meals[meal]}
                        onCheckedChange={(v) =>
                          update({ meals: { ...input.meals, [meal]: v === true } })
                        }
                      />
                      {meal === "lunch" ? "Déjeuners" : "Dîners"}
                    </label>
                  ))}
                </div>
                {noMeal && (
                  <p role="alert" className="text-destructive mt-2 text-sm font-semibold">
                    Choisis au moins un repas.
                  </p>
                )}
              </fieldset>

              {/* Ce qu'on a déjà */}
              <fieldset>
                <legend className="text-zen-green-dark text-sm font-bold">
                  Ce que tu as déjà chez toi
                </legend>
                <p className="text-zen-gray mt-1 mb-3 text-sm">
                  Touche ce que tu as (au moins un paquet). On part de là, et ça ne te coûte rien.
                </p>
                <div className="space-y-3">
                  {homeItems.map((group) => (
                    <div key={group.label}>
                      <p className="text-zen-ink mb-1.5 text-xs font-semibold tracking-wide uppercase">
                        {group.label}
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const on = owned.has(item.id);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggleOwned(item.id)}
                                className={cn(
                                  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold transition-colors",
                                  on
                                    ? "border-primary bg-zen-mint text-zen-green-dark"
                                    : "border-input text-zen-ink hover:bg-zen-mint/40 bg-white",
                                )}
                              >
                                {on && <Check className="size-3.5" aria-hidden />}
                                {item.name}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-start gap-2">
                  <Checkbox
                    id="placard"
                    checked={input.pantryOwned}
                    onCheckedChange={(v) => update({ pantryOwned: v === true })}
                    className="mt-0.5"
                  />
                  <Label htmlFor="placard" className="font-medium">
                    J'ai de l'huile, du sel, des épices et du bouillon
                  </Label>
                </div>
              </fieldset>

              {/* Contraintes */}
              <fieldset>
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">Contraintes</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {CONSTRAINTS.map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2">
                      <Checkbox
                        id={`eom-${key}`}
                        checked={input.constraints[key] ?? false}
                        onCheckedChange={(v) =>
                          update({ constraints: { ...input.constraints, [key]: v === true } })
                        }
                      />
                      <Label htmlFor={`eom-${key}`} className="font-medium">
                        {label}
                      </Label>
                    </div>
                  ))}
                </div>
              </fieldset>

              {loadError && (
                <p role="alert" className="text-destructive text-sm font-semibold">
                  Le calcul n'a pas pu se charger. Recharge la page et réessaie.
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={pending || noMeal || reserveTooHigh}
              >
                <CalendarCheck aria-hidden />{" "}
                {pending ? "Calcul en cours…" : "Mon plan jusqu'à la paie"}
              </Button>
            </form>
          </div>
        </div>
      </section>

      <div
        ref={resultRef}
        tabIndex={-1}
        className="container-zen scroll-mt-20 outline-none"
        aria-live="polite"
      >
        {result && (
          <div className="mt-10">
            {result.ok ? (
              <PaydayResult
                result={result}
                actions={
                  <Button
                    variant="accent"
                    onClick={() => run({ ...result.input, seed: randomSeed() })}
                  >
                    <RefreshCw aria-hidden /> Autres repas, même budget
                  </Button>
                }
              />
            ) : (
              <PaydayShortfall
                failure={result}
                onUseReserve={(reserve) => run({ ...result.input, reserve, seed: randomSeed() })}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
