import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import {
  FAMILY_LABELS,
  getRecipe,
  getRecipes,
  recipeDetails,
  RECIPE_SERVINGS,
} from "@/lib/recipes";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { formatEuros } from "@/lib/utils";

export function generateStaticParams() {
  return getRecipes().map((r) => ({ slug: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/recettes/[slug]">) {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) return {};
  const d = recipeDetails(r);
  return pageMetadata({
    title: `${r.name} : recette économique (${formatEuros(d.costPerServing)} la portion)`,
    description: `${r.name} en ${r.minutes} minutes, pour environ ${formatEuros(d.costPerServing)} la portion. Ingrédients, étapes et coût estimé.`,
    path: `/recettes/${r.id}`,
    image: `/recettes/${r.id}/opengraph-image`,
  });
}

export default async function RecipePage({ params }: PageProps<"/recettes/[slug]">) {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) notFound();
  const d = recipeDetails(r);
  const url = new URL(`/recettes/${r.id}`, site.url).toString();
  const diets = [
    d.diet.vegetarian && "Végétarien",
    d.diet.porkFree && "Sans porc",
    d.diet.lactoseFree && "Sans lactose",
  ].filter(Boolean) as string[];

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Recipe",
          name: r.name,
          description: `${r.name}, une recette économique à environ ${formatEuros(d.costPerServing)} la portion.`,
          image: [new URL(`/recettes/${r.id}/opengraph-image`, site.url).toString()],
          url,
          author: { "@type": "Organization", name: site.name, url: site.url },
          totalTime: `PT${r.minutes}M`,
          recipeYield: `${RECIPE_SERVINGS} portions`,
          recipeCategory: "Plat principal",
          recipeCuisine: "Française",
          keywords: [FAMILY_LABELS[r.family], "recette pas chère", "petit budget", ...diets].join(
            ", ",
          ),
          ...(d.diet.vegetarian ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
          recipeIngredient: d.ingredients.map((i) => i.label),
          recipeInstructions: r.steps.map((text, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            text,
          })),
          inLanguage: "fr-FR",
        }}
      />
      <header className="bg-zen-mint">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href="/recettes"
            className="text-zen-green-dark inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            <ChevronLeft className="size-4" aria-hidden /> Toutes les recettes
          </Link>
          <Badge className="mt-5 block w-fit bg-white">{FAMILY_LABELS[r.family]}</Badge>
          <h1 className="mt-3 text-3xl leading-tight sm:text-[2.6rem]">{r.name}</h1>
          <ul className="mt-6 grid grid-cols-3 gap-3 text-center">
            <li className="rounded-xl bg-white p-3">
              <Clock className="text-zen-green mx-auto size-5" aria-hidden />
              <p className="mt-1 font-bold">{r.minutes} min</p>
              <p className="text-zen-ink text-xs">au total</p>
            </li>
            <li className="rounded-xl bg-white p-3">
              <Users className="text-zen-green mx-auto size-5" aria-hidden />
              <p className="mt-1 font-bold">{RECIPE_SERVINGS} portions</p>
              <p className="text-zen-ink text-xs">adultes</p>
            </li>
            <li className="rounded-xl bg-white p-3">
              <Wallet className="text-zen-green mx-auto size-5" aria-hidden />
              <p className="mt-1 font-bold">{formatEuros(d.costPerServing)}</p>
              <p className="text-zen-ink text-xs">la portion</p>
            </li>
          </ul>
          {diets.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-2">
              {diets.map((x) => (
                <Badge key={x} variant="outline" className="bg-white">
                  {x}
                </Badge>
              ))}
            </p>
          )}
        </div>
      </header>
      <div className="mx-auto grid max-w-3xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="ingredients">
          <h2 id="ingredients" className="text-2xl">
            Ingrédients
          </h2>
          <ul className="mt-4 space-y-2">
            {d.ingredients.map((i) => (
              <li key={i.id} className="border-border flex justify-between gap-3 border-b pb-2">
                <span>{i.name}</span>
                <span className="shrink-0 font-semibold">{i.amount}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="etapes">
          <h2 id="etapes" className="text-2xl">
            Préparation
          </h2>
          <ol className="mt-4 space-y-4">
            {r.steps.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="bg-zen-green flex size-8 shrink-0 items-center justify-center rounded-full font-bold text-white">
                  {i + 1}
                </span>
                <p className="pt-1">{s}</p>
              </li>
            ))}
          </ol>
        </section>
        <div className="md:col-span-2">
          <PriceDisclaimer />
          <div className="bg-zen-cream mt-8 rounded-2xl p-6">
            <h2 className="text-xl">Intègre cette recette à ta semaine</h2>
            <p className="text-zen-ink mt-1">
              Le générateur compose 7 jours de repas autour de ton budget, avec la liste de courses.
            </p>
            <Button asChild className="mt-4">
              <Link href="/#generateur">Génère ton menu</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
