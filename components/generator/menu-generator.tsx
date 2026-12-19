"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { ArrowRight, Check, Link2, RefreshCw } from "lucide-react";
import { BUDGET_MAX, BUDGET_MIN } from "@/lib/generator/constants";
import { encodeInput } from "@/lib/generator/code";
import { randomSeed } from "@/lib/generator/random";
import type { GeneratorInput, GeneratorResult, Profile } from "@/lib/generator/types";
import { PROFILE_LABELS } from "@/lib/generator/profile-counts";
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
import { MoreOptions } from "./more-options";
import { ModeTabs } from "./mode-tabs";

// L'algorithme, les données et l'affichage du résultat ne sont chargés qu'au premier usage :
// la page d'accueil reste légère et rapide à afficher.
const loadGenerator = () => import("@/lib/generator");
const WeekResult = dynamic(() => import("./week-result").then((m) => m.WeekResult));

const DEFAULT_INPUT: GeneratorInput = {
  budget: 40,
  adults: 2,
  children: 0,
  // Midi et soir en batch cooking : « 14 repas, 5 fois aux fourneaux », le cas le plus parlant.
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "batch",
  seed: 0,
};

const PROFILE_HELP: Record<Profile, string> = {
  normal: "Portions adulte de référence",
  big: "Plus de féculents et de légumes secs",
  sport: "Protéines renforcées à chaque repas",
};

/** Profils adulte par adulte → nombre de « gros appétit » et de « sportifs ». */
function countsOf(list: Profile[]) {
  return {
    big: list.filter((p) => p === "big").length,
    sport: list.filter((p) => p === "sport").length,
  };
}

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
  const [profileList, setProfileList] = useState<Profile[]>(["normal", "normal"]);
  const [perAdult, setPerAdult] = useState(false);
  const [hygieneOpen, setHygieneOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const stickyCta = useStickyCta(formRef, submitRef, resultRef);

  const update = (patch: Partial<GeneratorInput>) => setInput((prev) => ({ ...prev, ...patch }));

  function setProfiles(list: Profile[]) {
    setProfileList(list);
    const c = countsOf(list);
    update({ profiles: c.big || c.sport ? c : undefined, bigAppetite: undefined });
  }
  function setAdults(adults: number) {
    const list = Array.from(
      { length: adults },
      (_, i) => profileList[i] ?? profileList[0] ?? "normal",
    );
    setProfileList(list);
    const c = countsOf(list);
    update({ adults, profiles: c.big || c.sport ? c : undefined });
  }
  const sameProfile = profileList.every((p) => p === profileList[0]);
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
          <div className="xl:pt-6">
            <ul aria-label="Le générateur en bref" className="mb-4 flex flex-wrap gap-2 sm:mb-6">
              {["Gratuit.", "Rien à installer.", "Pas d'inscription."].map((t) => (
                <li
                  key={t}
                  className="text-zen-green-dark inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold shadow-sm"
                >
                  <Check className="size-4" strokeWidth={3} aria-hidden /> {t}
                </li>
              ))}
            </ul>
            {intro}
          </div>
          <div>
            <ModeTabs active="semaine" className="mb-4" />
            <form
              id="generateur-formulaire"
              ref={formRef}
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
                  onChange={setAdults}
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
              </fieldset>

              {/* Profils */}
              <fieldset>
                <legend className="text-zen-green-dark mb-3 text-sm font-bold">
                  {input.adults > 1 && perAdult ? "Profil de chaque adulte" : "Profil"}
                </legend>
                {!(input.adults > 1 && perAdult) ? (
                  <RadioGroup
                    value={sameProfile ? profileList[0] : ""}
                    onValueChange={(p) => setProfiles(profileList.map(() => p as Profile))}
                    className="grid-cols-3"
                    aria-label="Profil"
                  >
                    {(["normal", "big", "sport"] as const).map((p) => (
                      <RadioTile
                        key={p}
                        value={p}
                        className="flex-col gap-0.5 px-2 py-3 text-center"
                      >
                        <span>{PROFILE_LABELS[p]}</span>
                        <span className="text-zen-ink text-xs leading-tight font-normal">
                          {PROFILE_HELP[p]}
                        </span>
                      </RadioTile>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="space-y-2">
                    {profileList.map((value, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-20 shrink-0 text-sm font-semibold">Adulte {i + 1}</span>
                        <RadioGroup
                          value={value}
                          onValueChange={(p) =>
                            setProfiles(profileList.map((x, j) => (j === i ? (p as Profile) : x)))
                          }
                          className="flex-1 grid-cols-3"
                          aria-label={`Profil de l'adulte ${i + 1}`}
                        >
                          {(["normal", "big", "sport"] as const).map((p) => (
                            <RadioTile key={p} value={p} className="min-h-10 px-1 py-1.5 text-xs">
                              {PROFILE_LABELS[p]}
                            </RadioTile>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                  </div>
                )}
                {input.adults > 1 && (
                  <button
                    type="button"
                    onClick={() => setPerAdult(!perAdult)}
                    className="text-zen-green-dark mt-2 min-h-9 text-sm font-semibold underline underline-offset-3"
                  >
                    {perAdult
                      ? "Même profil pour tout le monde"
                      : "Régler adulte par adulte (ex. 1 sportif + 1 normal)"}
                  </button>
                )}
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

              <MoreOptions
                input={input}
                update={update}
                hygiene={hygieneOpen}
                onHygieneChange={setHygieneOpen}
              />

              {loadError && (
                <p role="alert" className="text-destructive text-sm font-semibold">
                  Le générateur n'a pas pu se charger. Recharge la page et réessaie.
                </p>
              )}
              <Button
                ref={submitRef}
                type="submit"
                size="lg"
                className="w-full"
                disabled={pending || noMeal}
              >
                {pending ? "Je calcule…" : "Voir mon menu"} <ArrowRight aria-hidden />
              </Button>
              <PortionsNote className="text-center" />
            </form>
            {aside}
          </div>
        </div>
      </section>

      {/* Mobile : le formulaire est long, le bouton reste à portée de pouce tant qu'on le remplit. */}
      {stickyCta && (
        <div className="border-border fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(31_41_55/0.3)] backdrop-blur md:hidden">
          <Button
            type="submit"
            form="generateur-formulaire"
            size="lg"
            className="w-full"
            disabled={pending || noMeal}
          >
            {pending ? "Je calcule…" : "Voir mon menu"} <ArrowRight aria-hidden />
          </Button>
        </div>
      )}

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
                hygieneOpen={hygieneOpen}
                actions={(code) => (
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
                      <Link href={`/menu/${code}`}>
                        <Link2 aria-hidden /> Lien de ce menu
                      </Link>
                    </Button>
                  </>
                )}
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

/**
 * Le bouton fixe en bas de l'écran (mobile) : affiché tant que le formulaire est à l'écran, sauf
 * quand son propre bouton « Voir mon menu » est déjà visible, ou que le résultat est à l'écran.
 */
function useStickyCta(
  form: RefObject<HTMLFormElement | null>,
  submit: RefObject<HTMLButtonElement | null>,
  result: RefObject<HTMLDivElement | null>,
) {
  const [state, setState] = useState({ form: false, submit: false, result: false });
  useEffect(() => {
    const targets = [
      ["form", form.current],
      ["submit", submit.current],
      ["result", result.current],
    ] as const;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      setState((prev) => {
        const next = { ...prev };
        for (const entry of entries) {
          const key = targets.find(([, el]) => el === entry.target)?.[0];
          // Le résultat compte dès qu'il occupe un peu l'écran (pas sa marge vide).
          if (key) next[key] = entry.isIntersecting && entry.boundingClientRect.height > 1;
        }
        return next;
      });
    });
    for (const [, el] of targets) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [form, submit, result]);
  return state.form && !state.submit && !state.result;
}
