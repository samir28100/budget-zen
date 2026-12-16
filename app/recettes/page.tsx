import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { FAMILY_LABELS, getRecipes, recipeDetails } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { formatEuros } from "@/lib/utils";
import { FAMILIES } from "@/lib/generator/types";

export const metadata = pageMetadata({
  title: "Recettes pas chères et familiales, avec le prix à la portion",
  description:
    "Des recettes simples et pas chères, avec le coût par portion : pâtes, légumineuses, soupes, gratins, œufs… Toutes utilisées par le générateur de menus.",
  path: "/recettes",
});

export default function RecipesPage() {
  const recipes = getRecipes();
  return (
    <>
      <PageHeader kicker="les recettes" title="Des recettes pas chères, avec le prix à la portion">
        Ce sont les recettes qu'utilise le générateur, rangées par famille. Les prix sont des
        moyennes relevées dans une enseigne discount.
      </PageHeader>
      <div className="container-zen space-y-12 py-12">
        {FAMILIES.map((family) => {
          const list = recipes.filter((r) => r.family === family);
          if (list.length === 0) return null;
          return (
            <section key={family} aria-labelledby={`famille-${family}`}>
              <h2 id={`famille-${family}`} className="text-2xl">
                {FAMILY_LABELS[family]}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((r) => {
                  const d = recipeDetails(r);
                  return (
                    <li key={r.id}>
                      <Link
                        href={`/recettes/${r.id}`}
                        className="border-border shadow-soft hover:shadow-lift flex h-full flex-col rounded-xl border bg-white p-4"
                      >
                        <span className="text-zen-green-dark font-semibold">{r.name}</span>
                        <span className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="yellow">{formatEuros(d.costPerServing)} / portion</Badge>
                          <Badge variant="outline">{r.minutes} min</Badge>
                          {d.diet.vegetarian && <Badge>Végétarien</Badge>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
