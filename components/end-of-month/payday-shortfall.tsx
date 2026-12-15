import { TriangleAlert } from "lucide-react";
import type { EndOfMonthFailure } from "@/lib/generator/end-of-month";
import { Button } from "@/components/ui/button";
import { formatEuros } from "@/lib/utils";

interface Props {
  failure: EndOfMonthFailure;
  /** Relance le calcul avec une réserve plus petite (plus d'argent pour manger). */
  onUseReserve?: (reserve: number) => void;
}

export function PaydayShortfall({ failure, onUseReserve }: Props) {
  const { input, minimumFood } = failure;
  const short = failure.reason === "budget-too-low" || failure.reason === "no-food-budget";
  // Si la réserve permet de couvrir la nourriture, on propose de la réduire.
  const reserveNeeded =
    minimumFood !== undefined && input.money >= minimumFood ? input.money - minimumFood : null;
  const canShiftReserve = onUseReserve && reserveNeeded !== null && input.reserve > reserveNeeded;
  const tips = [
    input.meals.lunch &&
      input.meals.dinner &&
      "Si tu manges au travail ou à la cantine le midi, ne prévois que les dîners.",
    "Coche tout ce que tu as chez toi, même entamé : chaque paquet compte.",
    Object.values(input.constraints).some(Boolean) &&
      "Enlève une contrainte si elle n'est pas indispensable.",
  ].filter((t): t is string => Boolean(t));

  return (
    <div role="status" className="border-zen-yellow bg-zen-cream rounded-2xl border-2 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <TriangleAlert className="text-zen-ink mt-1 size-6 shrink-0" aria-hidden />
        <div>
          <h2 className="text-xl sm:text-2xl">
            {short
              ? "Ça ne passe pas encore. On regarde ensemble."
              : "On n'a pas pu faire ton plan"}
          </h2>
          <p className="text-zen-ink mt-2">{failure.explanation}</p>
          {short && minimumFood !== undefined && (
            <p className="text-zen-ink mt-2 font-semibold">
              Pour tenir, il faut garder environ {formatEuros(minimumFood, 0)} pour la nourriture.
            </p>
          )}
          {short && (
            <ul className="text-zen-ink mt-3 list-disc space-y-1 pl-5 text-sm">
              {tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
              <li>
                Regarde juste en dessous : il y a souvent de l'argent à récupérer cette semaine.
              </li>
            </ul>
          )}
          {canShiftReserve && (
            <Button
              className="mt-5 h-auto min-h-11 py-2 text-left whitespace-normal"
              onClick={() => onUseReserve(reserveNeeded)}
            >
              Garder {formatEuros(minimumFood!, 0)} pour manger, {formatEuros(reserveNeeded, 0)}{" "}
              pour le reste
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
