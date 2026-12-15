import type { ReactNode } from "react";
import type { GeneratorSuccess } from "@/lib/generator/types";
import { formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";

type ListData = Pick<
  GeneratorSuccess,
  "shoppingList" | "pantry" | "pantryTotal" | "groceriesTotal" | "total" | "remaining"
>;

export function ShoppingList({
  result,
  headingLevel = "h4",
  pantryNote,
  remainingLabel = "Reste sur ton budget",
}: {
  result: ListData;
  /** Niveau des titres de rayon, pour garder une hiérarchie de titres correcte. */
  headingLevel?: "h3" | "h4";
  /** Remplace le texte d'explication du fond de placard. */
  pantryNote?: ReactNode;
  remainingLabel?: string;
}) {
  const H = headingLevel;
  return (
    <div className="space-y-6">
      {result.shoppingList.map((group) => (
        <section key={group.aisle} aria-labelledby={`rayon-${group.aisle}`}>
          <div className="border-border flex items-baseline justify-between border-b pb-1.5">
            <H id={`rayon-${group.aisle}`} className="text-base">
              {group.label}
            </H>
            <span className="text-zen-gray text-sm font-semibold">
              {formatEuros(group.subtotal)}
            </span>
          </div>
          <ul className="divide-border/70 divide-y">
            {group.lines.map((l) => (
              <li key={l.ingredientId} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-zen-ink font-medium">{l.name}</p>
                  <p className="text-zen-gray text-sm">
                    {l.packs} × {l.packLabel} · utilisé : {formatQuantity(l.needed, l.unit)}
                  </p>
                </div>
                <span className="text-zen-ink shrink-0 font-semibold">{formatEuros(l.cost)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {result.pantry.length > 0 && (
        <section aria-labelledby="placard" className="bg-zen-cream @container rounded-xl p-4">
          <H id="placard" className="text-base">
            À vérifier dans tes placards
          </H>
          <p className="text-zen-ink mt-1 text-sm">
            {pantryNote ?? (
              <>
                Huile, épices, bouillon… On compte seulement ce que tu utilises cette semaine (
                {formatEuros(result.pantryTotal)} au total). Rachète-les uniquement s'il n'y en a
                plus.
              </>
            )}
          </p>
          <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm @md:grid-cols-2">
            {result.pantry.map((l) => (
              <li key={l.ingredientId} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  {l.name}{" "}
                  <span className="text-zen-ink/70">({formatQuantity(l.needed, l.unit)})</span>
                </span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatEuros(l.cost)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="bg-zen-mint space-y-1.5 rounded-xl p-4">
        <div className="flex justify-between text-sm">
          <dt>Courses (paquets entiers)</dt>
          <dd className="font-semibold">{formatEuros(result.groceriesTotal)}</dd>
        </div>
        <div className="flex justify-between text-sm">
          <dt>Fond de placard utilisé</dt>
          <dd className="font-semibold">{formatEuros(result.pantryTotal)}</dd>
        </div>
        <div className="border-zen-green/20 text-zen-green-dark flex justify-between border-t pt-2 text-lg font-bold">
          <dt>Total estimé</dt>
          <dd>{formatEuros(result.total)}</dd>
        </div>
        <div className="text-zen-green-dark flex justify-between text-sm">
          <dt>{remainingLabel}</dt>
          <dd className="font-semibold">{formatEuros(result.remaining)}</dd>
        </div>
      </dl>
    </div>
  );
}
