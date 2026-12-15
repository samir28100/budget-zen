import type { ReactNode } from "react";
import { Home, PiggyBank, ShoppingBasket, Utensils } from "lucide-react";
import type { EndOfMonthSuccess } from "@/lib/generator/end-of-month";
import { formatPeople, formatQuantity, formatServings } from "@/lib/format";
import { formatEuros } from "@/lib/utils";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { MealCard } from "@/components/generator/meal-card";
import { ShoppingList } from "@/components/generator/shopping-list";

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** « Aujourd'hui », « Demain », puis « Jeudi 18 décembre ». Calculé dans le navigateur. */
function dayLabel(offset: number): string {
  if (offset === 0) return "Aujourd'hui";
  if (offset === 1) return "Demain";
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const label = dayFormat.format(d);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

interface Props {
  result: EndOfMonthSuccess;
  actions?: ReactNode;
}

export function PaydayResult({ result, actions }: Props) {
  const { input } = result;
  const mealCount = result.days.reduce((n, d) => n + d.meals.length, 0);
  const payday = dayLabel(input.days).toLowerCase();

  return (
    <div className="space-y-10">
      <div className="bg-zen-green-dark rounded-2xl p-5 text-white sm:p-7">
        <h2 className="text-2xl text-white sm:text-3xl">
          Tu tiens jusqu'à la paie, et il te reste {formatEuros(result.cushion, 0)} de marge.
        </h2>
        <p className="mt-1 text-white/90">
          {mealCount} repas sur {input.days} jour{input.days > 1 ? "s" : ""} (
          {formatPeople(input.adults, input.children)}), en partant de ce que tu as chez toi. Paie
          prévue {payday}.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <ShoppingBasket className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">{formatEuros(result.total)}</span>
              <span className="text-sm text-white/85">de courses d'ici la paie</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <PiggyBank className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">
                {formatEuros(result.leftAtPayday)}
              </span>
              <span className="text-sm text-white/85">
                sur ton compte la veille de la paie
                {input.reserve > 0 ? ` (dont ${formatEuros(input.reserve, 0)} déjà prévus)` : ""}
              </span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <Utensils className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">
                {formatEuros(result.costPerMeal)}
              </span>
              <span className="text-sm text-white/85">par repas, pour tout le monde</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <Home className="size-6 shrink-0" aria-hidden />
            <span>
              <span className="block text-xl font-extrabold">
                {formatEuros(result.fromHomeValue)}
              </span>
              <span className="text-sm text-white/85">de repas déjà dans tes placards</span>
            </span>
          </li>
        </ul>
        {actions && <div className="mt-5 flex flex-wrap gap-3">{actions}</div>}
      </div>

      <section aria-labelledby="plan-jours">
        <h3 id="plan-jours" className="text-2xl">
          Le plan, jour par jour
        </h3>
        <p className="text-zen-gray mt-1 text-sm">
          {formatServings(result.servingsPerMeal)} par repas
          {input.children > 0 ? " (un enfant compte pour 0,6 portion)" : ""}. Chaque plat est
          cuisiné une fois pour deux repas ou plus : moins de courses, moins de gaspillage. Touche
          un plat pour voir la recette.
        </p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.days.map((day) => (
            <li key={day.day} className="bg-zen-mint/60 rounded-2xl p-3">
              <p className="text-zen-green-dark px-1 pb-2 font-bold">{dayLabel(day.day)}</p>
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

      <section aria-labelledby="courses-manquantes" className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <h3 id="courses-manquantes" className="text-2xl">
            Ce qu'il te manque
          </h3>
          <p className="text-zen-gray mt-1 mb-5 text-sm">
            Seulement ce que tu n'as pas déjà, en paquets entiers.
            {input.days > 7 &&
              " Fais tes courses en deux fois : les produits frais de la deuxième moitié s'achètent vers le jour 8, pas aujourd'hui."}
          </p>
          {result.shoppingList.length > 0 ? (
            <ShoppingList
              result={{ ...result, remaining: result.cushion }}
              headingLevel="h4"
              remainingLabel="Marge pour les imprévus"
              pantryNote={
                input.pantryOwned
                  ? "Tu nous as dit en avoir : on les compte à 0 €. Vérifie juste qu'il en reste assez."
                  : undefined
              }
            />
          ) : (
            <p className="bg-zen-mint text-zen-green-dark rounded-xl p-4 font-semibold">
              Rien à acheter : tout est déjà dans tes placards.
            </p>
          )}
          <PriceDisclaimer className="mt-4" />
        </div>
        {result.fromHome.length > 0 && (
          <aside aria-labelledby="deja-chez-toi" className="lg:pt-12">
            <div className="bg-zen-cream rounded-2xl p-5">
              <h4 id="deja-chez-toi" className="text-lg">
                Ce que tu utilises de chez toi
              </h4>
              <p className="text-zen-ink mt-1 text-sm">
                Environ {formatEuros(result.fromHomeValue)} de nourriture que tu as déjà payée et
                qui ne finira pas à la poubelle.
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {result.fromHome.map((item) => (
                  <li key={item.ingredientId} className="flex justify-between gap-3">
                    <span>{item.name}</span>
                    <span className="text-zen-ink/70 shrink-0">
                      {formatQuantity(item.used, item.unit)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </section>
    </div>
  );
}
