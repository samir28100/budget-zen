import type { ReactNode } from "react";
import { ChefHat, PiggyBank, ShoppingBasket } from "lucide-react";
import type { GeneratorSuccess } from "@/lib/generator/types";
import { formatPeople, formatServings } from "@/lib/format";
import { formatEuros } from "@/lib/utils";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { MealCard } from "./meal-card";
import { ShoppingList } from "./shopping-list";

interface Props {
  result: GeneratorSuccess;
  /** Boutons d'action affichés sous le résumé (autre semaine, partage…). */
  actions?: ReactNode;
  /** Bloc affiché après la liste de courses (formulaire email). */
  footer?: ReactNode;
  headingLevel?: "h1" | "h2";
}

export function WeekResult({ result, actions, footer, headingLevel = "h2" }: Props) {
  const { input } = result;
  const Heading = headingLevel;
  const Sub = headingLevel === "h1" ? "h2" : "h3";
  const mealCount = result.days.reduce((n, d) => n + d.meals.length, 0);
  const mealsLabel =
    input.meals.lunch && input.meals.dinner
      ? "midi et soir"
      : input.meals.lunch
        ? "le midi"
        : "le soir";
  const childDays = result.days.filter((d) => d.childrenPresent).map((d) => d.label.toLowerCase());
  const minServings = Math.min(...result.days.map((d) => d.servings));

  return (
    <div className="space-y-10">
      <div className="bg-zen-green-dark rounded-2xl p-5 text-white sm:p-7">
        <Heading className="text-2xl text-white sm:text-3xl">
          Ta semaine pour {formatEuros(input.budget, 0)}
        </Heading>
        <p className="mt-1 text-white/90">
          {formatPeople(input.adults, input.children)}
          {result.partialChildren
            ? ` (enfants : ${new Intl.ListFormat("fr", { type: "conjunction" }).format(childDays)})`
            : ""}
          , {mealsLabel}, {input.mode === "batch" ? "en batch cooking" : "en mode express"}.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <ShoppingBasket className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">{formatEuros(result.total)}</span>
              <span className="text-sm text-white/85">total estimé</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <PiggyBank className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">{formatEuros(result.remaining)}</span>
              <span className="text-sm text-white/85">restent sur ton budget</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <ChefHat className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">
                {result.dishes.length} plat{result.dishes.length > 1 ? "s" : ""}
              </span>
              <span className="text-sm text-white/85">à cuisiner pour {mealCount} repas</span>
            </span>
          </li>
        </ul>
        {actions && <div className="mt-5 flex flex-wrap gap-3">{actions}</div>}
      </div>

      <section aria-labelledby="menu-semaine">
        <Sub id="menu-semaine" className="text-2xl">
          Le menu
        </Sub>
        <p className="text-zen-gray mt-1 text-sm">
          {result.partialChildren
            ? `De ${formatServings(minServings)} à ${formatServings(result.servingsPerMeal)} par repas selon les jours`
            : `${formatServings(result.servingsPerMeal)} par repas`}
          {input.children > 0 ? " (un enfant compte pour 0,6 portion)" : ""}. Les ingrédients de
          chaque plat sont donnés pour tous les repas qu'il couvre. Touche un plat pour voir la
          recette.
        </p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.days.map((day) => (
            <li key={day.day} className="bg-zen-mint/60 rounded-2xl p-3">
              <p className="text-zen-green-dark flex items-center justify-between gap-2 px-1 pb-2 font-bold">
                {day.label}
                {result.partialChildren && (
                  <span className="text-zen-ink text-xs font-semibold">
                    {day.childrenPresent ? "avec les enfants" : "sans les enfants"}
                  </span>
                )}
              </p>
              <div className="space-y-2">
                {day.meals.map((meal) => {
                  const dish = result.dishes.find((d) => d.recipeId === meal.recipeId);
                  return (
                    <MealCard
                      key={meal.slot.meal}
                      meal={meal}
                      servings={dish?.servings ?? result.servingsPerMeal}
                      mealsCovered={dish?.slots.length ?? 1}
                    />
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="liste-courses" className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <Sub id="liste-courses" className="text-2xl">
            La liste de courses
          </Sub>
          <p className="text-zen-gray mt-1 mb-5 text-sm">
            Rangée par rayon. On compte des paquets entiers, comme en magasin.
            {result.leftoverValue >= 1 &&
              ` Il te restera environ ${formatEuros(result.leftoverValue, 0)} de produits entamés (riz, pâtes…) pour la semaine suivante.`}
          </p>
          <ShoppingList result={result} headingLevel={headingLevel === "h1" ? "h3" : "h4"} />
          <PriceDisclaimer className="mt-4" />
        </div>
        {footer && <div className="lg:pt-12">{footer}</div>}
      </section>
    </div>
  );
}
