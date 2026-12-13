import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MenuGenerator } from "@/components/generator/menu-generator";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { SampleMenus } from "@/components/marketing/sample-menus";
import { KitBlock } from "@/components/marketing/kit-block";
import { ArticleCard } from "@/components/content/article-card";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/lib/content";
import { JsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export default function HomePage() {
  const latest = getArticles().slice(0, 3);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: site.url,
          inLanguage: "fr-FR",
          description: site.description,
        }}
      />
      <section id="generateur" className="bg-zen-mint scroll-mt-16">
        <div className="container-zen grid gap-6 py-6 sm:gap-8 sm:py-12 lg:py-16 xl:grid-cols-[1fr_1.15fr] xl:gap-12">
          <div className="xl:pt-6">
            <p className="text-zen-green-dark text-sm font-bold tracking-wide uppercase">
              Générateur de menus
            </p>
            <h1 className="mt-2 text-3xl leading-tight sm:text-5xl">
              Ton menu de la semaine, à ton budget réel.
            </h1>
            <p className="text-zen-ink mt-3 text-base sm:mt-4 sm:text-lg">
              Indique ton budget courses : tu obtiens 7 jours de repas, la liste de courses par
              rayon et le coût de chaque portion. Des paquets entiers, comme en vrai.
            </p>
            <PriceDisclaimer className="mt-6 hidden xl:flex" />
          </div>
          <div>
            <MenuGenerator />
            <PriceDisclaimer className="mt-4 xl:hidden" />
          </div>
        </div>
      </section>

      <section aria-labelledby="menus-types" className="container-zen py-16">
        <h2 id="menus-types" className="text-3xl">
          Trois menus types pour te lancer
        </h2>
        <p className="text-zen-ink mt-2 mb-8 max-w-2xl">
          Des semaines complètes, avec la liste de courses et le coût par portion. Ouvre-en une pour
          voir à quoi ressemble ton futur menu.
        </p>
        <SampleMenus />
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="derniers-articles" className="bg-zen-cream/60">
          <div className="container-zen py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="derniers-articles" className="text-3xl">
                Les derniers conseils
              </h2>
              <Button asChild variant="link">
                <Link href="/conseils">
                  Tous les conseils <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {latest.map((a) => (
                <li key={a.slug}>
                  <ArticleCard article={a} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="container-zen pt-16">
        <KitBlock />
      </div>
    </>
  );
}
