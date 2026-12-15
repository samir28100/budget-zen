import { EndOfMonthPlanner } from "@/components/end-of-month/end-of-month-planner";
import { FindMoney } from "@/components/end-of-month/find-money";
import { KitBlock } from "@/components/marketing/kit-block";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { catalog } from "@/lib/generator/data";
import { HOME_ITEMS } from "@/lib/generator/end-of-month-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Fin de mois : tenir jusqu'à la paie avec ce qu'il te reste",
  description:
    "Indique ce qu'il te reste et dans combien de jours tombe ta paie : tu obtiens tes repas jusqu'au jour J, en partant de tes placards, et la petite liste de ce qui manque.",
  path: "/fin-de-mois",
});

const names = new Map(catalog.ingredients.map((i) => [i.id, i.name]));
const homeItems = HOME_ITEMS.map((g) => ({
  label: g.label,
  items: g.ids.filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id)! })),
}));

export default function EndOfMonthPage() {
  return (
    <>
      <EndOfMonthPlanner
        homeItems={homeItems}
        intro={
          <>
            <p className="text-zen-green-dark text-sm font-bold tracking-wide uppercase">
              Mode fin de mois
            </p>
            <h1 className="mt-2 text-3xl leading-tight sm:text-5xl">
              Il te reste peu, et la paie est encore loin ?
            </h1>
            <p className="text-zen-ink mt-3 text-base sm:mt-4 sm:text-lg">
              Dis-nous ce qu'il te reste et dans combien de jours tombe ta paie. On part de ce que
              tu as déjà dans tes placards, et on te donne tes repas jusqu'au jour J, avec la petite
              liste de ce qui manque.
            </p>
            <ul className="text-zen-ink mt-5 space-y-1.5 text-sm sm:text-base">
              <li>
                <strong className="text-zen-green-dark">Tes placards d'abord :</strong> ce que tu as
                déjà ne coûte rien.
              </li>
              <li>
                <strong className="text-zen-green-dark">Pas un euro de plus :</strong> on ne vend
                rien, on n'a aucun supermarché partenaire.
              </li>
              <li>
                <strong className="text-zen-green-dark">Une marge pour les imprévus :</strong> tu
                vois ce qu'il te reste le jour de la paie.
              </li>
            </ul>
            <PriceDisclaimer className="mt-6 hidden xl:flex" />
          </>
        }
      />
      <div className="container-zen space-y-16 py-16">
        <FindMoney />
        <KitBlock />
      </div>
    </>
  );
}
