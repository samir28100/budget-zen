"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Link2, RefreshCw, Sparkles } from "lucide-react";
import {
  BUDGET_MAX,
  BUDGET_MIN,
  encodeInput,
  generateWeek,
  randomSeed,
  type GeneratorInput,
  type GeneratorResult,
} from "@/lib/generator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioTile } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { formatEuros } from "@/lib/utils";
import { EmailForm } from "@/components/email/email-form";
import { ImpossibleBudget } from "./impossible-budget";
import { Stepper } from "./stepper";
import { WeekResult } from "./week-result";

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
] as const;

export function MenuGenerator() {
  const [input, setInput] = useState<GeneratorInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<GeneratorResult | null>(null);
  const [pending, startTransition] = useTransition();
  const resultRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<GeneratorInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const noMeal = !input.meals.lunch && !input.meals.dinner;

  function run(next: GeneratorInput) {
    startTransition(() => {
      setInput(next);
      setResult(generateWeek(next));
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        resultRef.current?.focus({ preventScroll: true });
      });
    });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (noMeal) return;
    run({ ...input, seed: randomSeed() });
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="border-border shadow-lift space-y-6 rounded-2xl border bg-white p-5 sm:p-7"
        aria-label="Générateur de menus"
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
        </fieldset>

        {/* Repas */}
        <fieldset>
          <legend className="text-zen-green-dark mb-3 text-sm font-bold">Repas à prévoir</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["lunch", "dinner"] as const).map((meal) => (
              <label
                key={meal}
                className="border-input has-[button[data-state=checked]]:border-primary has-[button[data-state=checked]]:bg-zen-mint flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border bg-white px-4 py-2 text-sm font-semibold"
              >
                <Checkbox
                  checked={input.meals[meal]}
                  onCheckedChange={(v) => update({ meals: { ...input.meals, [meal]: v === true } })}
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
                  checked={input.constraints[key]}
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
          <legend className="text-zen-green-dark mb-3 text-sm font-bold">Temps de cuisine</legend>
          <RadioGroup
            value={input.mode}
            onValueChange={(mode) => update({ mode: mode as GeneratorInput["mode"] })}
            className="grid-cols-2"
            aria-label="Temps de cuisine"
          >
            <RadioTile value="express" className="flex-col gap-0.5 py-3">
              <span>Express</span>
              <span className="text-zen-gray text-xs font-normal">20 min max</span>
            </RadioTile>
            <RadioTile value="batch" className="flex-col gap-0.5 py-3">
              <span>Batch cooking</span>
              <span className="text-zen-gray text-xs font-normal">on cuisine en avance</span>
            </RadioTile>
          </RadioGroup>
        </fieldset>

        <Button type="submit" size="lg" className="w-full" disabled={pending || noMeal}>
          <Sparkles aria-hidden /> Génère mon menu
        </Button>
      </form>

      <div ref={resultRef} tabIndex={-1} className="scroll-mt-20 outline-none" aria-live="polite">
        {result && (
          <div className="mt-10">
            {result.ok ? (
              <WeekResult
                result={result}
                actions={
                  <>
                    <Button
                      variant="accent"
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
    </div>
  );
}

export function MenuEmailCard({ code }: { code: string }) {
  return (
    <div className="bg-zen-cream rounded-2xl p-5 lg:sticky lg:top-24">
      <h3 className="text-lg">Recevoir ma liste de courses par email</h3>
      <p className="text-zen-ink mt-1 mb-4 text-sm">
        Pratique pour l'avoir sous la main au magasin. On t'envoie le menu et la liste, plus nos
        meilleurs conseils budget (1 à 2 emails par mois).
      </p>
      <EmailForm
        source="menu"
        menuCode={code}
        submitLabel="Recevoir ma liste"
        consentLabel="J'accepte de recevoir ma liste de courses et les emails de Budget Zen."
      />
    </div>
  );
}
