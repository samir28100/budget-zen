import Link from "next/link";
import { Clock, Repeat } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { catalog } from "@/lib/generator/data";
import type { MealEntry } from "@/lib/generator/types";
import { formatQuantity, formatServings } from "@/lib/format";
import { formatEuros } from "@/lib/utils";

const recipes = new Map(catalog.recipes.map((r) => [r.id, r]));
const ingredients = new Map(catalog.ingredients.map((i) => [i.id, i]));

/** Un repas du menu, avec la recette dépliable (balise <details> : accessible au clavier, sans JS). */
interface Props {
  meal: MealEntry;
  /** Portions à cuisiner pour tout le plat (tous les repas qu'il couvre). */
  servings: number;
  mealsCovered: number;
}

export function MealCard({ meal, servings, mealsCovered }: Props) {
  const recipe = recipes.get(meal.recipeId);
  const label = meal.slot.meal === "lunch" ? "Midi" : "Soir";
  return (
    <details className="group border-border open:shadow-soft rounded-xl border bg-white">
      <summary className="hover:bg-zen-mint/30 flex cursor-pointer list-none items-start justify-between gap-3 rounded-xl p-3 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <p className="text-zen-green text-xs font-semibold tracking-wide uppercase">{label}</p>
          <p className="text-zen-ink mt-0.5 font-semibold">{meal.recipeName}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {meal.isLeftover ? (
              <Badge variant="cream">
                <Repeat className="size-3" aria-hidden /> Déjà cuisiné (restes)
              </Badge>
            ) : (
              <Badge variant="outline">
                <Clock className="size-3" aria-hidden /> {meal.minutes} min
              </Badge>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-zen-green-dark text-sm font-bold">
            {formatEuros(meal.costPerServing)}
          </p>
          <p className="text-zen-gray text-xs">la portion</p>
        </div>
      </summary>
      {recipe && !meal.isLeftover && (
        <div className="border-border border-t px-3 pt-3 pb-4 text-sm">
          <p className="text-zen-green-dark font-semibold">
            {mealsCovered > 1
              ? `À cuisiner pour ${mealsCovered} repas (${formatServings(servings)})`
              : `Ingrédients (${formatServings(servings)})`}
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {recipe.ingredients.map((l) => {
              const ing = ingredients.get(l.id)!;
              return (
                <li key={l.id}>
                  {ing.name} : {formatQuantity(l.qtyPerServing * servings, ing.unit)}
                </li>
              );
            })}
          </ul>
          <p className="text-zen-green-dark mt-3 font-semibold">Préparation</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5">
            {recipe.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <Link
            href={`/recettes/${recipe.id}`}
            className="text-zen-green-dark mt-3 inline-block font-semibold underline underline-offset-3"
          >
            Voir la fiche recette
          </Link>
        </div>
      )}
      {meal.isLeftover && (
        <p className="border-border text-zen-ink border-t px-3 py-3 text-sm">
          Rien à cuisiner : ce plat a été préparé en plus grande quantité au repas précédent.
          Réchauffe et c'est prêt.
        </p>
      )}
    </details>
  );
}
