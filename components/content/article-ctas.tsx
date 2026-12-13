import Link from "next/link";
import { ClipboardCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Les deux appels à l'action en fin de chaque article. */
export function ArticleCtas() {
  return (
    <section aria-label="Pour aller plus loin" className="mt-14 grid gap-4 sm:grid-cols-2">
      <div className="bg-zen-mint flex flex-col rounded-2xl p-6">
        <Sparkles className="text-zen-green size-7" aria-hidden />
        <h2 className="mt-3 text-xl">Génère ton menu</h2>
        <p className="text-zen-ink mt-1 flex-1">
          7 jours de repas et la liste de courses chiffrée, calculés sur ton vrai budget.
        </p>
        <Button asChild className="mt-5 self-start">
          <Link href="/#generateur">Génère ton menu</Link>
        </Button>
      </div>
      <div className="bg-zen-cream flex flex-col rounded-2xl p-6">
        <ClipboardCheck className="text-zen-ink size-7" aria-hidden />
        <h2 className="mt-3 text-xl">Reçois la checklist gratuite</h2>
        <p className="text-zen-ink mt-1 flex-1">
          La checklist des abonnements à vérifier pour récupérer quelques euros chaque mois.
        </p>
        <Button asChild variant="accent" className="mt-5 self-start">
          <Link href="/checklist-gratuite">Reçois la checklist gratuite</Link>
        </Button>
      </div>
    </section>
  );
}
