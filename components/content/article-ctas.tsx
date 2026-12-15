import Link from "next/link";
import { ClipboardCheck, CookingPot } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Les deux appels à l'action en fin de chaque article. */
export function ArticleCtas() {
  return (
    <section aria-label="Pour aller plus loin" className="mt-14 grid gap-4 sm:grid-cols-2">
      <div className="bg-zen-mint flex flex-col rounded-2xl p-6">
        <CookingPot className="text-zen-green size-7" aria-hidden />
        <h2 className="mt-3 text-2xl">Et maintenant, ton menu</h2>
        <p className="text-zen-ink mt-1 flex-1">
          Donne ton budget de la semaine, tu récupères les repas et la liste de courses chiffrée.
        </p>
        <Button asChild className="mt-5 self-start">
          <Link href="/#generateur">Faire mon menu</Link>
        </Button>
      </div>
      <div className="bg-zen-cream flex flex-col rounded-2xl p-6">
        <ClipboardCheck className="text-zen-ink size-7" aria-hidden />
        <h2 className="mt-3 text-2xl">La checklist des abonnements</h2>
        <p className="text-zen-ink mt-1 flex-1">
          Gratuite, par email. De quoi retrouver les prélèvements que tu avais oubliés.
        </p>
        <Button asChild variant="accent" className="mt-5 self-start">
          <Link href="/checklist-gratuite">Je la veux</Link>
        </Button>
      </div>
      <p className="text-zen-ink text-sm sm:col-span-2">
        Plus que quelques euros avant la paie ?{" "}
        <Link
          href="/fin-de-mois"
          className="text-zen-green-dark font-semibold underline underline-offset-3"
        >
          Le mode fin de mois
        </Link>{" "}
        te sort les repas jusqu'au jour J, en partant de tes placards.
      </p>
    </section>
  );
}
