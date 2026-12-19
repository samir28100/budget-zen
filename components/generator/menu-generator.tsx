"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Link2, RefreshCw } from "lucide-react";
import { BUDGET_MAX, BUDGET_MIN } from "@/lib/generator/constants";
import { encodeInput } from "@/lib/generator/code";
import { randomSeed } from "@/lib/generator/random";
import type { GeneratorInput, GeneratorResult } from "@/lib/generator/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioTile } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { formatEuros } from "@/lib/utils";
import { ImpossibleBudget } from "./impossible-budget";
import { ChildrenDays } from "./children-days";
import { Stepper } from "./stepper";
import { PortionsNote } from "./portions-note";
import { MenuEmailCard } from "./menu-email-card";
import { countMenu } from "@/app/actions/count-menu";

// L'algorithme, les données et l'affichage du résultat ne sont chargés qu'au premier usage :
// la page d'accueil reste légère et rapide à afficher.
const loadGenerator = () => import("@/lib/generator");
const WeekResult = dynamic(() => import("./week-result").then((m) => m.WeekResult));

const DEFAULT_INPUT: GeneratorInput = {
  budget: 40,
  adults: 2,
  children: 0,
  meals: { lunch: false, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "express",
  seed: 0,
};

const CONSTRAINTS = [
  { key: "vegetarian", label: "Végétarien" },
  { key: "porkFree", label: "Sans porc" },
  { key: "lactoseFree", label: "Sans lactose" },
  { key: "noOven", label: "Pas de four" },
] as const;

interface Props {
  /** Titre et texte d'accroche, affichés à côté du formulaire. */
  intro: ReactNode;
  /** Affiché sous le formulaire (ex. mention sur les prix). */
  aside?: ReactNode;
}

/**
 * Le formulaire est dans le bandeau d'accueil ; le résultat s'affiche dessous, sur toute la
 * largeur de la page (et pas dans la colonne étroite du formulaire).
 */
export function MenuGenerator({ intro, aside }: Props) {
  const [input, setInput] = useState<GeneratorInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<GeneratorResult | null>(null);
  const [pending, setPending] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<GeneratorInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const noMeal = !input.meals.lunch && !input.meals.dinner;

  async function run(next: GeneratorInput) {
    setPending(true);
    setLoadError(false);
    try {
      const { generateWeek } = await loadGenerator();
      const week = generateWeek(next);
      setInput(next);
      setResult(week);
      // Compteur public : un menu réellement composé = +1 (sans cookie ni donnée perso).
      if (week.ok) void countMenu("semaine", next.seed.toString(36)).catch(() => {});
    } catch (error) {
      console.error("[générateur]", error);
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
    if (noMeal) return;
    run({ ...input, seed: randomSeed() });
  }

  return (
    <>
      <section id="generateur" className="bg-zen-mint scroll-mt-16">
        <div className="container-zen grid gap-6 py-6 sm:gap-8 sm:py-12 lg:py-16 xl:grid-cols-[1fr_1.15fr] xl:gap-12">
          <div className="xl:pt-6">{intro}</div>
          <div>
            <form
              onSubmit={onSubmit}
              className="border-border shadow-lift space-y-6 rounded-2xl border bg-white p-5 sm:p-7"
              aria-label="Générateur de menus"
              // Précharge l'algorithme dès que la personne commence à remplir le formulaire.
              onFocus={() => void loadGenerator()}
              onPointerEnter={() => void loadGenerator()}
            >
              {/* Budget */}
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <Label htmlFor="budget">Ton budget courses de la semaine</Label>
                  <output htmlFor="budget" className="text-zen-green-dark text-3xl font-extrabold">
                    {formatEuros(input.budget, 0)}
                  </output>
                </div>
                <Slider
                  id="budget"
                  aria-label="Budget courses de la semaine, en euros"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step={1}
                  value={[input.budget]}
                  onValueChange={([budget]) => update({ budget })}
                  className="mt-2"
                />
                <div className="text-zen-gray flex justify-between text-xs" aria-hidden>
                  <span>{BUDGET_MIN} €</span>
                  <span>{BUDGET_MAX} €</span>
                </div>
              </div>

              {/* Personnes */}
              <fieldset className="space-y-3">
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">
                  Vous êtes combien ?
                </legend>
                <Stepper
                  id="adultes"
                  label="Adultes"
                  value={input.adults}
                  min={1}
                  max={6}
                  onChange={(adults) => update({ adults })}
                />
                <Stepper
                  id="enfants"
                  label="Enfants"
                  value={input.children}
                  min={0}
                  max={6}
                  onChange={(children) => update({ children })}
                />
                {input.children > 0 && (
                  <ChildrenDays
                    value={input.childrenDays}
                    onChange={(childrenDays) => update({ childrenDays })}
                  />
                )}
                <div className="flex items-start gap-2 pt-1">
                  <Checkbox
                    id="gros-appetit"
                    checked={input.bigAppetite ?? false}
                    onCheckedChange={(v) => update({ bigAppetite: v === true })}
                    aria-describedby="gros-appetit-aide"
                  />
                  <div>
                    <Label htmlFor="gros-appetit" className="font-medium">
                      Gros appétit
                    </Label>
                    <p id="gros-appetit-aide" className="text-zen-ink text-xs">
                      Plus de pâtes, riz, pommes de terre et légumes secs dans chaque assiette.
                    </p>
                  </div>
                </div>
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

              {/* Contraintes */}
              <fieldset>
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">Contraintes</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {CONSTRAINTS.map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2">
                      <Checkbox
                        id={`c-${key}`}
                        checked={input.constraints[key] ?? false}
                        onCheckedChange={(v) =>
                          update({ constraints: { ...input.constraints, [key]: v === true } })
                        }
                      />
                      <Label htmlFor={`c-${key}`} className="font-medium">
                        {label}
                      </Label>
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* Temps */}
              <fieldset>
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">
                  Temps de cuisine
                </legend>
                <RadioGroup
                  value={input.mode}
                  onValueChange={(mode) => update({ mode: mode as GeneratorInput["mode"] })}
                  className="grid-cols-2"
                  aria-label="Temps de cuisine"
                >
                  <RadioTile value="express" className="flex-col gap-0.5 py-3">
                    <span>Express</span>
                    <span className="text-zen-ink text-xs font-normal">20 min max</span>
                  </RadioTile>
                  <RadioTile value="batch" className="flex-col gap-0.5 py-3">
                    <span>Batch cooking</span>
                    <span className="text-zen-ink text-xs font-normal">on cuisine en avance</span>
                  </RadioTile>
                </RadioGroup>
              </fieldset>

              {loadError && (
                <p role="alert" className="text-destructive text-sm font-semibold">
                  Le générateur n'a pas pu se charger. Recharge la page et réessaie.
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={pending || noMeal}>
                {pending ? "Je calcule…" : "Voir mon menu"} <ArrowRight aria-hidden />
              </Button>
              <PortionsNote className="text-center" />
            </form>
            {aside}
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
              <WeekResult
                key={`${encodeInput(result.input)}`}
                result={result}
                animate
                actions={
                  <>
                    <Button
                      variant="outline"
                      className="border-white/40 bg-transparent text-white hover:bg-white/10"
                      onClick={() => run({ ...result.input, seed: randomSeed() })}
                    >
                      <RefreshCw aria-hidden /> Générer une autre semaine
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="border-white/40 bg-transparent text-white hover:bg-white/10"
                    >
                      <Link href={`/menu/${encodeInput(result.input)}`}>
                        <Link2 aria-hidden /> Lien de ce menu
                      </Link>
                    </Button>
                  </>
                }
                footer={<MenuEmailCard code={encodeInput(result.input)} />}
              />
            ) : (
              <ImpossibleBudget
                failure={result}
                onUseBudget={(budget) => run({ ...result.input, budget, seed: randomSeed() })}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
