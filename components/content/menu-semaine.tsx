import Link from "next/link";
import { decodeInput, generateWeek } from "@/lib/generator";
import { formatPeople } from "@/lib/format";
import { formatEuros } from "@/lib/utils";
import { ShoppingList } from "@/components/generator/shopping-list";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";

/**
 * Menu calculé en direct par le générateur, à insérer dans un article MDX :
 * <MenuSemaine code="hnpjpryi" />. Il reste à jour quand les prix changent.
 */
export function MenuSemaine({ code, liste = true }: { code: string; liste?: boolean }) {
  const input = decodeInput(code);
  const r = input ? generateWeek(input) : null;
  if (!r || !r.ok) {
    return (
      <p className="my-6 rounded-xl bg-zen-cream p-4">
        Ce menu d'exemple ne tient plus dans son budget avec les prix actuels.{" "}
        <Link href="/#generateur" className="font-semibold underline">
          Génère ton propre menu
        </Link>{" "}
        pour avoir une version à jour.
      </p>
    );
  }
  return (
    <div className="not-prose my-8 space-y-6">
      <div className="border-border overflow-hidden rounded-2xl border">
        <div className="bg-zen-green-dark px-4 py-3 text-white">
          <p className="font-bold">
            Menu pour {formatPeople(r.input.adults, r.input.children)} : {formatEuros(r.total)}{" "}
            estimés
          </p>
          <p className="text-sm text-white/85">
            {r.dishes.length} plats cuisinés pour {r.days.reduce((n, d) => n + d.meals.length, 0)}{" "}
            repas
          </p>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-zen-mint text-zen-green-dark">
            <tr>
              <th scope="col" className="px-3 py-2">
                Jour
              </th>
              {r.input.meals.lunch && (
                <th scope="col" className="px-3 py-2">
                  Midi
                </th>
              )}
              {r.input.meals.dinner && (
                <th scope="col" className="px-3 py-2">
                  Soir
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {r.days.map((d) => (
              <tr key={d.day} className="border-border border-t align-top">
                <th scope="row" className="px-3 py-2 font-semibold">
                  {d.label}
                </th>
                {d.meals.map((m) => (
                  <td key={m.slot.meal} className="px-3 py-2">
                    {m.recipeName}
                    <span className="text-zen-gray block text-xs">
                      {m.isLeftover ? "restes" : `${m.minutes} min`} ·{" "}
                      {formatEuros(m.costPerServing)} la portion
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {liste && (
        <div>
          <p className="text-zen-green-dark mb-3 text-lg font-bold">La liste de courses</p>
          <ShoppingList result={r} headingLevel="h3" />
          <PriceDisclaimer className="mt-3" />
        </div>
      )}
      <p>
        <Link
          href={`/menu/${code}`}
          className="text-zen-green-dark font-semibold underline underline-offset-3"
        >
          Ouvrir ce menu avec les recettes détaillées
        </Link>
      </p>
    </div>
  );
}
