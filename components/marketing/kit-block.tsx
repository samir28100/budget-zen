import Link from "next/link";
import { CalendarCheck, ListChecks, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const kitItems = [
  {
    icon: Table2,
    title: "Le tableau de budget",
    text: "Le tableau qui te dit chaque matin combien tu peux dépenser, et te prévient avant le découvert. Pour Google Sheets ou Excel.",
  },
  {
    icon: CalendarCheck,
    title: "Le défi 30 jours",
    text: "Un petit geste par jour pendant 30 jours pour reprendre la main sur ton budget.",
  },
  {
    icon: ListChecks,
    title: "La checklist des abonnements",
    text: "Pour retrouver les prélèvements que tu avais oubliés, et les couper.",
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
          <p className="kicker text-zen-yellow">le kit Tenir le mois</p>
          <h2 id="kit-titre" className="mt-2 text-3xl text-white sm:text-4xl">
            Trois fichiers pour tenir ton budget sans y passer tes soirées.
          </h2>
          <p className="mt-3 text-white/90">
            Un tableur, un défi de 30 jours et une checklist. Tu paies {site.kitPrice} une fois, et
            c'est à toi.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg">
              <a href={site.kitUrl}>Je prends le kit</a>
            </Button>
            <Button asChild variant="link" className="hover:text-zen-mint text-white">
              <Link href="/kit">Ce qu'il y a dedans</Link>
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
