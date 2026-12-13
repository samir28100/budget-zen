import { TriangleAlert } from "lucide-react";
import { BUDGET_MAX } from "@/lib/generator/constants";
import type { GeneratorFailure } from "@/lib/generator/types";
import { Button } from "@/components/ui/button";
import { formatEuros } from "@/lib/utils";

interface Props {
  failure: GeneratorFailure;
  onUseBudget?: (budget: number) => void;
}

export function ImpossibleBudget({ failure, onUseBudget }: Props) {
  const min = failure.minimumBudget;
  const { input } = failure;
  const tips = [
    input.mode === "express" &&
      "Passe en batch cooking : cuisiner en grosses quantités revient moins cher.",
    input.meals.lunch &&
      input.meals.dinner &&
      "Ne prévois que les dîners si tu manges à la cantine ou au travail le midi.",
    Object.values(input.constraints).some(Boolean) &&
      "Enlève une contrainte si elle n'est pas indispensable.",
  ].filter((t): t is string => Boolean(t));
  const canTry = onUseBudget && min !== undefined && min <= BUDGET_MAX;
  return (
    <div role="status" className="border-zen-yellow bg-zen-cream rounded-2xl border-2 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <TriangleAlert className="text-zen-ink mt-1 size-6 shrink-0" aria-hidden />
        <div>
          <h2 className="text-xl sm:text-2xl">
            {failure.reason === "budget-too-low"
              ? "Ce budget est trop serré pour cette semaine"
              : "On n'a pas pu composer ta semaine"}
          </h2>
          <p className="text-zen-ink mt-2">{failure.explanation}</p>
          {failure.reason === "budget-too-low" && tips.length > 0 && (
            <ul className="text-zen-ink mt-3 list-disc space-y-1 pl-5 text-sm">
              {tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          {canTry && (
            <Button className="mt-5" onClick={() => onUseBudget(min)}>
              Essayer avec {formatEuros(min, 0)}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
