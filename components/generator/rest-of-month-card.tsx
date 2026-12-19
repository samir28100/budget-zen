import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FEATURES } from "@/lib/features";

/** « Et le reste du mois ? » : affiché seulement si FEATURES.restOfMonthCard vaut true. */
export function RestOfMonthCard() {
  if (!FEATURES.restOfMonthCard) return null;
  return (
    <section
      aria-labelledby="reste-du-mois"
      className="bg-zen-cream flex flex-col gap-4 rounded-[1.75rem] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <div>
        <h2 id="reste-du-mois" className="text-2xl leading-tight sm:text-3xl">
          Et le reste du mois ?
        </h2>
        <p className="text-zen-ink mt-2 max-w-2xl text-[15px]">
          Ménage, lessive, factures… Le tableau Tenir le mois te dit chaque matin combien tu peux
          dépenser, tout compris.
        </p>
      </div>
      <Button asChild size="lg" className="shrink-0">
        <Link href="/kit">
          Voir le tableau <ArrowRight aria-hidden />
        </Link>
      </Button>
    </section>
  );
}
