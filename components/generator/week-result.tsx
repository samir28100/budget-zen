"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ImageDown, Minus, Plus, Recycle, Shuffle, ShoppingCart } from "lucide-react";
import type { Family, FullWeekOptions, GeneratorSuccess } from "@/lib/generator/types";
import { catalog } from "@/lib/generator/data";
import { householdRecipe } from "@/lib/generator/profiles";
import { profileCounts, profileSummary } from "@/lib/generator/profile-counts";
import { pricedCatalog, SUPERMARKET_GAP } from "@/lib/generator/stores";
import { coverage, weekView } from "@/lib/generator/week-extras";
import { useStoredList } from "@/lib/local-store";
import { encodeInput } from "@/lib/generator/code";
import {
  dishIndexForDay,
  editsOf,
  festiveCandidate,
  FESTIVE_RECIPES,
  rebuildWeek,
  swapDish,
  type WeekEdits,
} from "@/lib/generator/adjust";
import { feteOn, shortDate, upcomingWeek, weekRange } from "@/lib/fetes";
import { formatPeople, formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { DISH_COLORS, Plate } from "./plate";
import { ShoppingChecklist } from "./shopping-checklist";
import { WeekExtrasPanel } from "./week-extras-panel";
import { RestOfMonthCard } from "./rest-of-month-card";

const recipes = new Map(catalog.recipes.map((r) => [r.id, r]));
const ingredients = new Map(catalog.ingredients.map((i) => [i.id, i]));
const OWNED_KEY = "tlm-deja";
const DAY_NAMES = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const DAY_LABELS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

interface Props {
  result: GeneratorSuccess;
  /** Boutons d'action affichés dans le récap (autre semaine, lien, PDF…), selon le code du menu. */
  actions?: ReactNode | ((code: string) => ReactNode);
  /** Ouvre d'emblée le bloc « À racheter quand c'est fini » (option du formulaire). */
  hygieneOpen?: boolean;
  /** Bloc affiché tout en bas, sous la liste de courses (inscription). */
  footer?: ReactNode;
  headingLevel?: "h1" | "h2";
  /** Total qui s'incrémente et cartes qui arrivent une à une (juste après un calcul). */
  animate?: boolean;
}

function useCountUp(value: number, enabled: boolean) {
  const [progress, setProgress] = useState(enabled ? 0 : 1);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let t0 = 0;
    const step = (t: number) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setProgress(1);
        return;
      }
      t0 ||= t;
      const k = Math.min(1, (t - t0) / 1100);
      setProgress(k);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [enabled]);
  return value * (1 - Math.pow(1 - progress, 3));
}

const noSubscribe = () => () => {};
/** La date de lundi prochain, lue dans le navigateur (pas au rendu serveur). */
function useWeekStart(): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => upcomingWeek(new Date())[0].toDateString(),
    () => null,
  );
}

function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h === 0 ? `${m} min` : `${h} h ${String(m).padStart(2, "0")}`;
}

export function WeekResult({
  result: base,
  actions,
  footer,
  headingLevel = "h2",
  animate = false,
  hygieneOpen = false,
}: Props) {
  const Heading = headingLevel;
  const Sub = headingLevel === "h1" ? "h2" : "h3";
  const Sub2 = headingLevel === "h1" ? "h3" : "h4";

  const [edits, setEdits] = useState<WeekEdits>(() => editsOf(base));
  const [attempts, setAttempts] = useState<number[]>(() => base.dishes.map(() => 0));
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [imageState, setImageState] = useState<"idle" | "working" | "error">("idle");

  const weekStart = useWeekStart();
  const dates = useMemo(() => (weekStart ? upcomingWeek(new Date(weekStart)) : null), [weekStart]);

  const result = useMemo(() => {
    const same =
      edits.recipeIds.every((id, i) => id === base.dishes[i]?.recipeId) &&
      edits.servings.every((s) => s === undefined);
    return same ? base : rebuildWeek(base, edits);
  }, [base, edits]);

  const [fullWeek, setFullWeek] = useState<FullWeekOptions | undefined>(base.input.fullWeek);
  const [hygiene, setHygiene] = useStoredList(`tlm-hygiene:${encodeInput(base.input)}`);
  const [owned, setOwned] = useStoredList(OWNED_KEY);
  const ownedKey = owned.join(",");
  const hygieneKey = hygiene.join(",");
  const view = useMemo(
    () =>
      weekView(result, {
        fullWeek,
        hygiene: hygieneKey ? hygieneKey.split(",") : [],
        owned: ownedKey ? ownedKey.split(",") : [],
      }),
    [result, fullWeek, hygieneKey, ownedKey],
  );
  function setOwnedOne(id: string, on: boolean) {
    setOwned(on ? [...owned, id] : owned.filter((x) => x !== id));
  }

  // Le menu tel qu'il est affiché (avec la semaine complète choisie ici) : lien, cases cochées.
  const input = useMemo(
    () => ({ ...result.input, ...(fullWeek ? { fullWeek } : { fullWeek: undefined }) }),
    [result.input, fullWeek],
  );
  const code = encodeInput(input);
  const pricedById = useMemo(
    () => new Map(pricedCatalog(catalog, input.store).ingredients.map((i) => [i.id, i])),
    [input.store],
  );
  const profiles = profileCounts(input);
  const covered = coverage(
    input,
    result.days.reduce((n, d) => n + d.meals.length, 0),
    {
      fullWeek,
      hygiene: view.hygiene.length > 0,
    },
  );
  const portions = result.dishes.reduce((s, d) => s + d.servings, 0);
  const mealCount = result.days.reduce((n, d) => n + d.meals.length, 0);
  const shownTotal = useCountUp(view.total, animate);
  const perPortion = portions > 0 ? view.mealsTotal / portions : 0;
  const platePerPortion =
    portions > 0 ? Math.max(0, view.mealsTotal - result.leftoverValue) / portions : 0;
  const remaining = input.budget - view.total;
  const perLabel = input.children > 0 ? "par part et par repas" : "par personne et par repas";
  const mealsLabel =
    input.meals.lunch && input.meals.dinner
      ? "midi et soir"
      : input.meals.lunch
        ? "le midi"
        : "le soir";

  const dishes = result.dishes.map((d, i) => {
    const catalogRecipe = recipes.get(d.recipeId)!;
    // Quantités adaptées aux profils du foyer (gros appétit, sportif), comme dans le générateur.
    const r = householdRecipe(catalogRecipe, input, pricedById);
    const first = d.slots[0];
    const meal = result.days[first.day].meals.find((m) => m.slot.meal === first.meal)!;
    return {
      index: i,
      recipe: r,
      servings: d.servings,
      meals: d.slots.length,
      cost: meal.costPerServing * d.servings,
      ppp: meal.costPerServing,
      when: `${DAY_LABELS[first.day]} ${first.meal === "lunch" ? "midi" : "soir"}`,
      day: first.day,
      color: DISH_COLORS[i % DISH_COLORS.length],
    };
  });
  const minutes = dishes.reduce((s, d) => s + d.recipe.minutes, 0);
  const current = dishes[Math.min(selected, dishes.length - 1)];
  const storageKey = encodeInput(result.input);

  // Barre « Où vont tes X € » : chaque plat (au prorata), les paquets entamés, le reste de la
  // semaine, l'hygiène, ce qui reste. « J'ai déjà » baisse les plats au prorata.
  const mealsShare = result.total > 0 ? Math.min(1, view.mealsTotal / result.total) : 1;
  const bar = [
    ...dishes.map((d) => ({
      label: d.recipe.name,
      short: shortName(d.recipe.name),
      amount: d.cost * mealsShare,
      color: d.color.accent,
    })),
    {
      label: "Paquets entamés",
      short: "Paquets entamés",
      amount: result.leftoverValue * mealsShare,
      color: "rgb(255 255 255 / .22)",
    },
    {
      label: "Petits-déjeuners, pain, laitages, goûters, boissons",
      short: "Reste de la semaine",
      amount: view.extrasTotal,
      color: "#9ad1b8",
    },
    {
      label: "Hygiène et ménage",
      short: "Hygiène, ménage",
      amount: view.hygieneTotal,
      color: "#c9b8e8",
    },
    { label: "Gardés", short: "Gardés", amount: Math.max(0, remaining), color: "#f2b705" },
  ].filter((b) => b.amount > 0.005);
  const barScale = Math.max(input.budget, view.total);

  // Jours de fête de la semaine.
  const fetes = (dates ?? [])
    .map((date, day) => ({ date, day, label: feteOn(date) }))
    .filter((f): f is { date: Date; day: number; label: string } => !!f.label);
  const festive = fetes.length > 0 ? fetes[fetes.length - 1] : null;
  const festiveIndex = festive ? dishIndexForDay(result, festive.day) : -1;
  const festiveId =
    festiveIndex < 0
      ? null
      : FESTIVE_RECIPES.includes(edits.recipeIds[festiveIndex])
        ? edits.recipeIds[festiveIndex]
        : festiveCandidate(base, edits, festiveIndex);
  const festiveOn = festiveIndex >= 0 && festiveId === edits.recipeIds[festiveIndex];

  function changeDish(index: number) {
    const next = swapDish(base, edits, index, attempts[index]);
    if (!next) {
      setNotice("Aucun autre plat ne tient dans ton budget pour ce repas.");
      return;
    }
    setAttempts((a) => a.map((n, i) => (i === index ? n + 1 : n)));
    setEdits(next);
    setSelected(index);
    setNotice(
      `${recipes.get(next.recipeIds[index])!.name} remplace ce plat. Le total et la liste de courses sont à jour.`,
    );
  }

  function setServings(index: number, value: number) {
    const servings = [...edits.servings];
    servings[index] = Math.max(1, Math.min(60, value));
    setEdits({ ...edits, servings });
  }

  function applyFestive() {
    if (festiveIndex < 0 || !festiveId) return;
    const recipeIds = [...edits.recipeIds];
    recipeIds[festiveIndex] = festiveOn ? base.dishes[festiveIndex].recipeId : festiveId;
    setEdits({ ...edits, recipeIds });
    setSelected(festiveIndex);
  }

  async function saveImage() {
    setImageState("working");
    try {
      const { renderStory, shareOrDownload } = await import("@/lib/story-image");
      const shown = dishes.slice(0, dishes.length > 7 ? 6 : 7);
      const blob = await renderStory({
        headline: formatEuros(result.total),
        perPerson: `${formatEuros(perPortion)} ${perLabel}`,
        details: `${mealCount} repas pour ${formatPeople(input.adults, input.children)} · ${dishes.length} plats à cuisiner`,
        dishes: shown.map((d) => ({
          when: d.when,
          name: d.recipe.name,
          family: d.recipe.family,
          price: `${d.recipe.minutes} min`,
          meals: `${d.meals} repas`,
        })),
        more: dishes.length - shown.length,
      });
      await shareOrDownload(blob, "menu-de-la-semaine-tenir-le-mois.png");
      setImageState("idle");
    } catch (error) {
      console.error("[image du menu]", error);
      setImageState("error");
    }
  }

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* 1. Récap */}
      <div className="bg-zen-green-dark relative overflow-hidden rounded-[1.75rem] p-5 text-white sm:p-8 lg:p-10">
        <div
          aria-hidden
          className="absolute -top-16 -right-14 size-56 rounded-full border-[36px] border-white/5 sm:size-72"
        />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-10">
          <div>
            <p
              className="-rotate-2 text-2xl text-[#f2b705] sm:text-3xl"
              style={{ fontFamily: "var(--font-hand)" }}
            >
              {dates ? `ta semaine ${weekRange(dates)}` : "ta semaine est prête"}
            </p>
            <Heading className="mt-2 text-[2.1rem] leading-[1.05] text-white sm:text-5xl">
              {mealCount} repas.
              <br />
              {dishes.length} fois aux fourneaux.
              <br />
              <span className="text-[#f2b705] italic tabular-nums">
                {formatEuros(shownTotal)}
              </span>{" "}
              <span className="text-xl font-normal text-white/85 not-italic sm:text-2xl">
                la semaine
              </span>
            </Heading>
            <p className="mt-3 text-[15px] text-white/90">
              {formatPeople(input.adults, input.children)} · {profileSummary(input)}, {mealsLabel},{" "}
              {input.mode === "batch" ? "en batch cooking" : "en mode express"}
              {input.smallFridge ? " · petit frigo" : ""}
              {input.noFreezer ? ", sans congélateur" : ""}.
            </p>
            <p className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-sm leading-relaxed text-white/95">
              <span aria-hidden>✅ </span>
              <span className="font-bold">Compris :</span> {covered.included.join(", ")}
              {covered.excluded.length > 0 && (
                <>
                  {" "}
                  · <span aria-hidden>❌ </span>
                  <span className="font-bold">Non compris :</span> {covered.excluded.join(", ")} —{" "}
                  <a href="#semaine-complete" className="underline underline-offset-2">
                    ajoute-les ci-dessous
                  </a>
                </>
              )}
            </p>
            {view.overBudget > 0 && (
              <div
                role="status"
                className="mt-3 rounded-xl bg-[#fff4d6] p-3 text-[15px] text-[#1f2937]"
              >
                <p className="font-bold">
                  {formatEuros(view.total)}, soit {formatEuros(view.overBudget)} de plus que ton
                  budget.
                </p>
                {view.alternatives.length > 0 && (
                  <>
                    <p className="mt-1 text-sm">Pour te rapprocher de ton budget :</p>
                    <ul className="mt-1 space-y-1">
                      {view.alternatives.map((a) => (
                        <li
                          key={a.label}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="min-w-0 flex-1">
                            {a.label} <span className="font-bold">(−{formatEuros(a.saving)})</span>
                          </span>
                          <button
                            type="button"
                            className="min-h-9 shrink-0 rounded-full border border-[#1f2937]/30 px-3 font-semibold hover:bg-white"
                            onClick={() => fullWeek && setFullWeek({ ...fullWeek, ...a.apply })}
                          >
                            Choisir
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
            <p className="mt-2 text-sm text-white/75">
              {input.store === "supermarche"
                ? `Prix moyens estimés en supermarché classique (environ +${(SUPERMARKET_GAP * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} % par rapport au discount, un ordre de grandeur).`
                : "Prix moyens estimés en enseigne discount."}
              {view.ownedSaving > 0 &&
                ` « J'ai déjà » : ${formatEuros(view.ownedSaving)} en moins.`}
            </p>
          </div>
          <div className="grid content-start gap-3">
            <div className="rounded-3xl bg-[#f2b705] p-5 text-[#1f2937] sm:p-6">
              <p
                className="text-5xl leading-none font-semibold tracking-tight tabular-nums sm:text-6xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatEuros(perPortion)}
              </p>
              <p className="mt-2 text-base font-bold sm:text-lg">{perLabel}</p>
              {result.leftoverValue >= 0.5 && (
                <p className="mt-1 text-sm">
                  Dont {formatEuros(platePerPortion)} dans l&apos;assiette. Le reste, ce sont les
                  paquets entamés qui restent dans tes placards.
                </p>
              )}
              {input.children > 0 && (
                <p className="mt-1 text-sm">Un enfant compte pour 0,6 part.</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-2xl font-bold">{formatMinutes(minutes)}</p>
                <p className="text-sm text-white/85">en cuisine, en tout</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-2xl font-bold">{formatEuros(Math.max(0, remaining))}</p>
                <p className="text-sm text-white/85">gardés sur {formatEuros(input.budget, 0)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild className="bg-white text-[#1f5c43] hover:bg-white/90">
            <a href="#liste-courses">
              <ShoppingCart aria-hidden /> Voir ma liste de courses
            </a>
          </Button>
          <Button variant="accent" onClick={saveImage} disabled={imageState === "working"}>
            <ImageDown aria-hidden />{" "}
            {imageState === "working" ? "Préparation de l'image…" : "Enregistrer en image"}
          </Button>
          {typeof actions === "function" ? actions(code) : actions}
        </div>
        {imageState === "error" && (
          <p role="alert" className="relative mt-2 text-sm font-semibold text-white">
            L'image n'a pas pu être créée sur cet appareil. Essaie depuis un autre navigateur.
          </p>
        )}

        <div className="relative mt-8">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <Sub className="text-base text-white sm:text-lg" style={{ fontFamily: "inherit" }}>
              Où vont tes {formatEuros(input.budget, 0)}
            </Sub>
            <span className="text-sm text-white/85">total {formatEuros(view.total)}</span>
          </div>
          {/* Ordinateur : grands segments légendés. Mobile : barre simple. Légende en liste partout. */}
          <div className="hidden h-[4.5rem] gap-[3px] overflow-hidden rounded-2xl sm:flex">
            {bar.map((b) => (
              <div
                key={b.label}
                title={`${b.label} : ${formatEuros(b.amount)}`}
                className="flex min-w-0 flex-col justify-center px-3"
                style={{
                  width: `${(b.amount / barScale) * 100}%`,
                  background: b.color,
                  color: b.label === "Paquets entamés" ? "#fff" : "#1f2937",
                }}
              >
                {b.amount / barScale >= 0.12 && (
                  <>
                    <span className="truncate text-[15px] font-bold">{b.short}</span>
                    <span className="truncate text-sm font-semibold">{formatEuros(b.amount)}</span>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex h-4 gap-0.5 overflow-hidden rounded-full sm:hidden" aria-hidden>
            {bar.map((b) => (
              <div
                key={b.label}
                style={{ width: `${(b.amount / barScale) * 100}%`, background: b.color }}
              />
            ))}
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {bar.map((b) => (
              <li key={b.label} className="flex items-center gap-2.5 text-sm">
                <span
                  className="size-3 shrink-0 rounded-[4px] ring-1 ring-white/30"
                  style={{ background: b.color }}
                />
                <span className="min-w-0 flex-1 truncate">{b.label}</span>
                <span className="font-bold">{formatEuros(b.amount)}</span>
              </li>
            ))}
          </ul>
          {result.leftoverValue >= 0.5 && (
            <p className="mt-3 text-sm text-white/85">
              « Paquets entamés » : ce qui reste dans tes placards pour la semaine suivante (riz,
              pâtes, semoule…).
            </p>
          )}
        </div>
      </div>

      {/* 2. Les plats à cuisiner */}
      <section aria-labelledby="sessions">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Sub id="sessions" className="text-[1.65rem] sm:text-4xl">
            {dishes.length} fois aux fourneaux
          </Sub>
          <p className="text-zen-ink text-[15px]">
            {input.mode === "batch"
              ? input.smallFridge
                ? "Petit frigo : tu cuisines une fois, tu manges deux fois, et les restes sont mangés dans les 3 jours."
                : "Tu cuisines une fois, tu manges deux ou trois fois."
              : "Des plats rapides, prêts en 20 minutes maximum."}
          </p>
        </div>
        {notice && (
          <p
            role="status"
            className="bg-zen-mint text-zen-green-dark mt-4 rounded-xl px-4 py-3 text-[15px] font-semibold"
          >
            {notice}
          </p>
        )}
        <ol className="-mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-1 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
          {dishes.map((d) => {
            const on = d.index === current.index;
            return (
              <li
                key={`${d.index}-${d.recipe.id}`}
                className={`flex w-[15rem] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-white sm:w-auto ${animate ? "animate-rise" : ""} ${on ? "shadow-lift ring-zen-ink ring-[3px]" : "shadow-soft"}`}
                style={animate ? { animationDelay: `${d.index * 80}ms` } : undefined}
              >
                <button
                  type="button"
                  onClick={() => setSelected(d.index)}
                  aria-pressed={on}
                  aria-label={`Voir la recette : ${d.recipe.name}`}
                  className="group flex flex-1 flex-col text-left"
                >
                  <span
                    className="relative flex h-32 w-full items-end justify-center"
                    style={{ background: d.color.tint }}
                  >
                    <span className="text-zen-ink absolute top-3 left-3 z-10 rounded-full bg-white px-2.5 py-1 text-[13px] font-bold">
                      {d.when}
                    </span>
                    <span className="-mb-12 transition-transform duration-500 group-hover:rotate-12 motion-reduce:transition-none">
                      <Plate family={d.recipe.family as Family} size={124} />
                    </span>
                  </span>
                  <span className="block px-4 pt-14 pb-2">
                    <span
                      className="text-zen-ink block min-h-[2.6em] text-lg leading-tight font-semibold"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {d.recipe.name}
                    </span>
                    <span className="text-zen-ink mt-2 flex flex-wrap justify-between gap-x-2 text-sm">
                      <span>
                        {d.recipe.minutes} min · {d.meals} repas
                      </span>
                      <span className="text-zen-green-dark font-bold">
                        {formatEuros(d.ppp)} / part
                      </span>
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => changeDish(d.index)}
                  className="border-input text-zen-green-dark hover:bg-zen-mint/50 mx-3 mt-2 mb-3 flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-dashed text-sm font-bold"
                >
                  <Shuffle className="size-4" aria-hidden /> Changer ce plat
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 3. La recette du plat choisi */}
      <section
        aria-labelledby="recette"
        className="shadow-lift grid overflow-hidden rounded-[1.75rem] bg-white md:grid-cols-[17rem_1fr] lg:grid-cols-[19rem_1fr_1fr]"
      >
        <div
          className="flex flex-col items-center justify-center gap-4 p-6"
          style={{ background: current.color.tint }}
        >
          <Plate family={current.recipe.family as Family} size={200} />
          <p className="flex flex-wrap justify-center gap-2 text-[15px] font-semibold">
            <span className="rounded-full bg-white px-3 py-1">{current.recipe.minutes} min</span>
            <span className="rounded-full bg-white px-3 py-1">
              {formatEuros(current.ppp)} la part
            </span>
          </p>
        </div>
        <div className="p-5 sm:p-7">
          <p className="text-zen-green text-xl" style={{ fontFamily: "var(--font-hand)" }}>
            {current.when}, pour {current.meals} repas
          </p>
          <Sub id="recette" className="mt-1 text-2xl sm:text-3xl">
            {current.recipe.name}
          </Sub>
          <div className="bg-muted mt-4 flex items-center justify-between gap-3 rounded-2xl py-2 pr-2 pl-4">
            <p className="text-[15px]">
              <span className="font-bold">{formatPortions(current.servings)}</span>{" "}
              <span className="text-zen-gray">· {formatEuros(current.cost)} le plat</span>
            </p>
            <span className="flex gap-1.5">
              <Button
                variant="outline"
                size="icon"
                aria-label="Une part de moins"
                onClick={() => setServings(current.index, current.servings - 1)}
                disabled={current.servings <= 1}
              >
                <Minus aria-hidden />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Une part de plus"
                onClick={() => setServings(current.index, current.servings + 1)}
              >
                <Plus aria-hidden />
              </Button>
            </span>
          </div>
          {profiles.sport > 0 && (
            <p className="text-zen-ink mt-3 text-sm">
              Profil sportif : protéines renforcées
              {current.recipe.ingredients.some((l) => l.id === "fromage-blanc")
                ? ", avec du fromage blanc nature en accompagnement ou en dessert."
                : " (plus de légumes secs, d'œufs, de poulet ou de thon)."}
            </p>
          )}
          <Sub2 className="mt-5 text-base">Ingrédients</Sub2>
          <ul className="mt-2">
            {current.recipe.ingredients.map((l) => {
              const ing = ingredients.get(l.id)!;
              return (
                <li
                  key={l.id}
                  className="border-border/70 flex justify-between gap-3 border-b py-2 text-[15px]"
                >
                  <span>{ing.name}</span>
                  <span className="shrink-0 font-semibold">
                    {formatQuantity(l.qtyPerServing * current.servings, ing.unit)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-col p-5 pt-0 sm:p-7 md:col-span-2 lg:col-span-1 lg:pt-7">
          <Sub2 className="text-base lg:mt-[4.6rem]">Préparation</Sub2>
          <ol className="mt-3 flex-1 space-y-3">
            {current.recipe.steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-[15px] leading-relaxed">
                <span
                  className="text-zen-green-dark w-6 shrink-0 text-2xl leading-none font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <Button asChild variant="outline" className="mt-5 self-start">
            <Link href={`/recettes/${current.recipe.id}`}>Voir la fiche recette</Link>
          </Button>
        </div>
      </section>

      {/* 4. Le planning */}
      <section aria-labelledby="planning">
        <Sub id="planning" className="text-[1.65rem] sm:text-4xl">
          Ta semaine, jour par jour
        </Sub>
        <p className="text-zen-ink mt-1 text-[15px]">
          Chaque couleur est un plat. « Resservi » : le plat cuisiné plus tôt, rien à refaire.
        </p>
        <ol className="mt-5 grid gap-3 lg:grid-cols-7 lg:gap-2">
          {result.days.map((day) => {
            const fete = dates ? feteOn(dates[day.day]) : null;
            return (
              <li key={day.day} className="grid gap-2">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:block lg:min-h-[4.25rem]">
                  <span className="font-bold">{day.label}</span>{" "}
                  {dates && (
                    <span className="text-zen-gray text-sm lg:block">
                      {shortDate(dates[day.day])}
                    </span>
                  )}
                  {fete && (
                    <span className="mt-0.5 inline-block rounded-full bg-[#c0392b] px-2.5 py-0.5 text-[13px] font-bold text-white">
                      {fete}
                    </span>
                  )}
                </p>
                <div
                  className={`grid gap-2 lg:grid-cols-1 ${day.meals.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}
                >
                  {day.meals.map((meal) => {
                    const index = result.dishes.findIndex((d) =>
                      d.slots.some((s) => s.day === meal.slot.day && s.meal === meal.slot.meal),
                    );
                    const d = dishes[index];
                    const cooked = d.day;
                    return (
                      <button
                        key={meal.slot.meal}
                        type="button"
                        onClick={() => {
                          setSelected(index);
                          document.getElementById("recette")?.scrollIntoView({ block: "center" });
                        }}
                        className="flex min-h-[5.5rem] flex-col justify-between gap-1.5 rounded-2xl p-3 text-left lg:min-h-[7rem]"
                        style={{ background: meal.isLeftover ? d.color.tint : d.color.accent }}
                        aria-label={`${day.label} ${meal.slot.meal === "lunch" ? "midi" : "soir"} : ${meal.recipeName}${meal.isLeftover ? ", resservi" : ""}`}
                      >
                        <span className="text-zen-ink inline-flex w-fit items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-[13px] font-bold">
                          {meal.isLeftover && <Recycle className="size-3.5" aria-hidden />}
                          {meal.slot.meal === "lunch" ? "Midi" : "Soir"} ·{" "}
                          {meal.isLeftover ? "resservi" : "à cuisiner"}
                        </span>
                        <span>
                          <span className="text-zen-ink block text-[15px] leading-tight font-bold">
                            <span className="lg:hidden">{meal.recipeName}</span>
                            <span className="hidden lg:inline">{shortName(meal.recipeName)}</span>
                          </span>
                          <span className="text-zen-ink/85 block text-[13px]">
                            {meal.isLeftover
                              ? `cuisiné ${DAY_NAMES[cooked]}`
                              : `${meal.minutes} min`}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
        {festive && festiveId && (
          <div className="mt-4 flex flex-col gap-4 rounded-3xl border-2 border-[#c0392b] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <Plate family={recipes.get(festiveId)!.family as Family} size={72} />
            <div className="flex-1">
              <p className="text-sm font-bold tracking-wide text-[#c0392b] uppercase">
                {DAY_LABELS[festive.day]} {festive.date.getDate()} · {festive.label}
              </p>
              <p className="mt-1 text-base">
                {festiveOn ? (
                  <>
                    <span className="font-bold">C'est au menu :</span>{" "}
                    {recipes.get(festiveId)!.name}, un repas de fête petit budget.
                  </>
                ) : (
                  <>
                    <span className="font-bold">Un repas de fête petit budget ?</span>{" "}
                    {recipes.get(festiveId)!.name}, pour rester dans ton budget.
                  </>
                )}
              </p>
            </div>
            <Button
              onClick={applyFestive}
              className={
                festiveOn
                  ? "border-2 border-[#c0392b] bg-white text-[#c0392b] hover:bg-[#fbe9e7]"
                  : "bg-[#c0392b] text-white hover:bg-[#a93226]"
              }
            >
              {festiveOn ? "Revenir au plat prévu" : "Le mettre au menu"}
            </Button>
          </div>
        )}
      </section>

      {/* 5. Semaine complète, hygiène et ménage */}
      <WeekExtrasPanel
        input={input}
        view={view}
        fullWeek={fullWeek}
        onFullWeekChange={setFullWeek}
        hygiene={hygiene}
        onHygieneChange={setHygiene}
        hygieneOpen={hygieneOpen}
        headingLevel={Sub2 === "h3" ? "h3" : "h4"}
      />

      {/* 6. La liste de courses */}
      <section id="liste-courses" aria-labelledby="liste-courses-titre" className="scroll-mt-24">
        <Sub id="liste-courses-titre" className="text-[1.65rem] sm:text-4xl">
          Ta liste de courses pour la semaine
        </Sub>
        <p className="text-zen-ink mt-1 mb-4 text-[15px]">
          Une seule liste pour tous les plats, rangée par rayon. Les quantités sont additionnées, on
          compte des paquets entiers comme en magasin, et tes cases restent cochées si tu recharges
          la page.
        </p>
        {view.twoTrips && (
          <p className="text-zen-ink mb-4 text-[15px]">
            {view.shoppingList.some((g) => g.lines.some((l) => l.trip === 1))
              ? "Petit frigo : les courses se font en 2 fois, pour ne pas stocker trop de frais. On compte des paquets entiers à chaque fois."
              : "Petit frigo : cette semaine, les produits frais fragiles sont mangés en début de semaine. Un seul passage suffit."}
          </p>
        )}
        <ShoppingChecklist
          result={view}
          storageKey={storageKey}
          headingLevel={Sub2 === "h3" ? "h3" : "h4"}
          owned={view.owned}
          onOwnedChange={setOwnedOne}
        />
        <PriceDisclaimer className="mt-4" />
      </section>

      <RestOfMonthCard />

      {footer}
    </div>
  );
}

function formatPortions(n: number) {
  const s = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n);
  return `${s} part${n > 1 ? "s" : ""}`;
}

/** Nom court pour les cases du planning et la barre du budget. */
function shortName(name: string) {
  return name.split(/,| et | aux /)[0].trim();
}
