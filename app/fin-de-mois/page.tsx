import { EndOfMonthPlanner } from "@/components/end-of-month/end-of-month-planner";
import { FindMoney } from "@/components/end-of-month/find-money";
import { KitBlock } from "@/components/marketing/kit-block";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { catalog } from "@/lib/generator/data";
import { HOME_ITEMS } from "@/lib/generator/end-of-month-config";
import { EndOfMonthFaq } from "@/components/end-of-month/end-of-month-faq";
import { JsonLd, pageMetadata, webAppJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Fin de mois difficile : que manger jusqu'à la paie avec ce qu'il reste",
  description:
    "Fin de mois serrée ? Indique ce qu'il te reste et dans combien de jours tombe ta paie : tu obtiens tes repas pas chers jusqu'au jour J, en partant de tes placards. Gratuit.",
  path: "/fin-de-mois",
});

const names = new Map(catalog.ingredients.map((i) => [i.id, i.name]));
const homeItems = HOME_ITEMS.map((g) => ({
  label: g.label,
  items: g.ids.filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id)! })),
}));

const steps = [
  {
    title: "Tu dis ce qu'il te reste",
    example: "Exemple : 47 € sur le compte, paie dans 10 jours.",
  },
  {
    title: "On vide tes placards d'abord",
    example: "Pâtes, riz, œufs… Ce que tu as déjà est compté à 0 €.",
  },
  {
    title: "Tu n'achètes que ce qui manque",
    example: "Ici, 28 € de courses pour 20 repas, pas un paquet de plus.",
  },
  {
    title: "Tu sais ce qu'il te restera le jour de la paie",
    example: "Ici, 19 € de marge pour les imprévus.",
  },
];

export default function EndOfMonthPage() {
  return (
    <>
      <JsonLd
        data={webAppJsonLd({
          name: "Mode fin de mois : tenir jusqu'à la paie",
          description:
            "Tes repas jusqu'au jour de la paie, calculés à partir de ce qui reste sur ton compte et dans tes placards.",
          path: "/fin-de-mois",
        })}
      />
      <EndOfMonthPlanner
        homeItems={homeItems}
        intro={
          <>
            <p className="kicker">le mode fin de mois</p>
            <h1 className="mt-3 text-[2.1rem] leading-[1.05] sm:text-6xl">
              Tenir jusqu'à la paie avec <span className="marker">ce qu'il reste.</span>
            </h1>
            <p className="text-zen-ink mt-3 text-base sm:mt-4 sm:text-lg">
              On ne part pas d'un budget idéal. On part de ce qu'il y a sur ton compte et dans tes
              placards, et on fait durer.
            </p>
            <ol className="mt-5 space-y-2.5">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3 rounded-xl bg-white/70 p-3">
                  <span className="bg-zen-green-dark inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-sm sm:text-base">
                    <strong className="text-zen-green-dark block">{step.title}</strong>
                    <span className="text-zen-ink">{step.example}</span>
                  </span>
                </li>
              ))}
            </ol>
            <PriceDisclaimer className="mt-6 hidden xl:flex" />
          </>
        }
      />
      <div className="container-zen space-y-16 py-16">
        <FindMoney />
        <EndOfMonthFaq />
        <KitBlock />
      </div>
    </>
  );
}
