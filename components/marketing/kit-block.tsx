import Link from "next/link";
import { CalendarCheck, ListChecks, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const kitItems = [
  {
    icon: Table2,
    title: "Le tableau de budget",
    text: "Pour Google Sheets ou Excel : tu notes tes revenus et tes dépenses, il calcule le reste.",
  },
  {
    icon: CalendarCheck,
    title: "Le défi 30 jours",
    text: "Une petite action par jour pour mettre 300 € de côté en un mois.",
  },
  {
    icon: ListChecks,
    title: "La checklist des abonnements",
    text: "Pour repérer et couper les abonnements qui ne te servent plus.",
  },
];

export function KitBlock() {
  return (
    <section
      aria-labelledby="kit-titre"
      className="bg-zen-green-dark rounded-3xl p-6 text-white sm:p-10"
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <p className="text-zen-yellow text-sm font-bold tracking-wide uppercase">
            Le Kit Budget Zen
          </p>
          <h2 id="kit-titre" className="mt-2 text-3xl text-white">
            Tout pour reprendre la main sur ton budget, en un seul kit.
          </h2>
          <p className="mt-3 text-white/90">
            Trois outils simples, prêts à l'emploi, pour {site.kitPrice}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg">
              <a href={site.kitUrl}>Obtenir le kit ({site.kitPrice})</a>
            </Button>
            <Button asChild variant="link" className="hover:text-zen-mint text-white">
              <Link href="/kit">Voir le détail</Link>
            </Button>
          </div>
        </div>
        <ul className="grid gap-3">
          {kitItems.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-2xl bg-white/10 p-4">
              <Icon className="text-zen-yellow mt-0.5 size-6 shrink-0" aria-hidden />
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-sm text-white/90">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
