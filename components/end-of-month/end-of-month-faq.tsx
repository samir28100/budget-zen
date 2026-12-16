import Link from "next/link";
import { getRecipes, recipeDetails } from "@/lib/recipes";
import { formatEuros } from "@/lib/utils";
import { faqJsonLd, JsonLd } from "@/lib/seo";

/**
 * Questions fréquentes de la page Fin de mois. Elles reprennent les questions que les gens
 * tapent vraiment dans Google (« comment tenir jusqu'à la fin du mois », « que manger en fin de
 * mois »…). Les prix viennent du catalogue : ils restent justes si les recettes changent.
 */
const priced = getRecipes()
  .map((r) => ({ r, cost: recipeDetails(r).costPerServing }))
  .sort((a, b) => a.cost - b.cost);
const cheapest = priced.slice(0, 6);
const minCost = priced[0]?.cost ?? 0;
const maxCost = priced.at(-1)?.cost ?? 0;

const cheapestText = cheapest
  .map(({ r, cost }) => `${r.name} (${formatEuros(cost)} la portion)`)
  .join(", ");

const faq: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: "Comment tenir jusqu'à la fin du mois quand il reste peu d'argent pour manger ?",
    a: "Pars de ce que tu as déjà : fais le tour des placards, du frigo et du congélateur avant d'acheter quoi que ce soit. Compte les jours jusqu'à la paie, puis construis les repas autour des féculents, des légumineuses, des œufs et des légumes surgelés. N'achète que ce qui manque pour compléter ces repas. C'est exactement ce que fait le mode fin de mois.",
    body: (
      <>
        Pars de ce que tu as déjà : fais le tour des placards, du frigo et du congélateur avant
        d'acheter quoi que ce soit. Compte les jours jusqu'à la paie, puis construis les repas
        autour des féculents, des légumineuses, des œufs et des légumes surgelés. N'achète que ce
        qui manque pour compléter ces repas. C'est exactement ce que fait le mode fin de mois
        ci-dessus.
      </>
    ),
  },
  {
    q: "Que manger en fin de mois quand il ne reste presque rien ?",
    a: `Les plats les moins chers du site sont : ${cheapestText}. Ils tournent autour des pâtes, du riz, des lentilles et des œufs, qu'on a souvent déjà dans ses placards.`,
    body: (
      <>
        Les plats les moins chers du site tournent autour des pâtes, du riz, des lentilles et des
        œufs, qu'on a souvent déjà dans ses placards :
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {cheapest.map(({ r, cost }) => (
            <li key={r.id}>
              <Link
                href={`/recettes/${r.id}`}
                className="text-zen-green-dark font-semibold underline underline-offset-3"
              >
                {r.name}
              </Link>{" "}
              : {formatEuros(cost)} la portion
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    q: "Combien coûte un repas fait maison quand on a un petit budget ?",
    a: `Avec les recettes de Tenir le mois, une portion coûte entre ${formatEuros(minCost)} et ${formatEuros(maxCost)}, d'après des prix moyens relevés en enseigne discount. Si tu as déjà une partie des ingrédients chez toi, le mode fin de mois les compte à 0 € et le coût baisse encore.`,
    body: (
      <>
        Avec{" "}
        <Link
          href="/recettes"
          className="text-zen-green-dark font-semibold underline underline-offset-3"
        >
          nos recettes
        </Link>
        , une portion coûte entre {formatEuros(minCost)} et {formatEuros(maxCost)}, d'après des prix
        moyens relevés en enseigne discount. Si tu as déjà une partie des ingrédients chez toi, le
        mode fin de mois les compte à 0 € et le coût baisse encore.
      </>
    ),
  },
  {
    q: "Et si je n'ai pas de four ?",
    a: "Coche « Pas de four » dans le formulaire : seules les recettes qui se font à la poêle ou à la casserole sont proposées.",
    body: (
      <>
        Coche « Pas de four » dans le formulaire : seules les recettes qui se font à la poêle ou à
        la casserole sont proposées.
      </>
    ),
  },
  {
    q: "Le mode fin de mois est-il gratuit ?",
    a: "Oui. Il est gratuit et sans inscription : tu remplis le formulaire, tu obtiens tes repas jusqu'à la paie et ta liste de courses.",
    body: (
      <>
        Oui. Il est gratuit et sans inscription : tu remplis le formulaire, tu obtiens tes repas
        jusqu'à la paie et ta liste de courses. Pour préparer les semaines normales, il y a aussi{" "}
        <Link href="/" className="text-zen-green-dark font-semibold underline underline-offset-3">
          le générateur de menus de la semaine
        </Link>
        .
      </>
    ),
  },
];

export function EndOfMonthFaq() {
  return (
    <section aria-labelledby="faq-fin-de-mois">
      <JsonLd data={faqJsonLd(faq)} />
      <h2 id="faq-fin-de-mois" className="text-3xl sm:text-4xl">
        Fin de mois difficile : tes questions
      </h2>
      <div className="mt-6 max-w-3xl space-y-3">
        {faq.map((f) => (
          <details key={f.q} className="group rounded-xl bg-white p-5 shadow-sm">
            <summary className="cursor-pointer font-semibold">{f.q}</summary>
            <div className="text-zen-ink mt-3">{f.body}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
