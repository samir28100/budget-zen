import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MenuGenerator } from "@/components/generator/menu-generator";
import { Suspense } from "react";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";
import { MenuCounter, WeekMenuCounter } from "@/components/marketing/public-counters";
import { SampleMenus } from "@/components/marketing/sample-menus";
import { KitBlock } from "@/components/marketing/kit-block";
import { PhilosophyIntro } from "@/components/marketing/philosophy-intro";
import { ArticleCard } from "@/components/content/article-card";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/lib/content";
import { JsonLd, pageMetadata, webAppJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Menu de la semaine pas cher selon ton budget | Tenir le mois",
  description:
    "Générateur gratuit : tu donnes ton budget (30 €, 40 €, 60 €…), tu obtiens 7 jours de repas pas chers et la liste de courses chiffrée par rayon. Sans inscription.",
  path: "/",
});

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
          publisher: {
            "@type": "Organization",
            name: site.name,
            url: site.url,
            logo: new URL("/icon.svg", site.url).toString(),
            sameAs: Object.values(site.social),
          },
        }}
      />
      <JsonLd
        data={webAppJsonLd({
          name: "Générateur de menus de la semaine selon ton budget",
          description:
            "7 jours de repas calculés sur ton budget, avec la liste de courses chiffrée au paquet près.",
          path: "/",
        })}
      />
      <MenuGenerator
        intro={
          <>
            <p className="kicker">le générateur de menus</p>
            <h1 className="mt-3 text-[2.1rem] leading-[1.05] sm:text-6xl">
              Tu as 40 € pour manger cette semaine{"\u00a0"}?{" "}
              <span className="marker">On fait avec.</span>
            </h1>
            <p className="text-zen-ink mt-4 text-base sm:mt-5 sm:text-lg">
              Tu mets ton budget, tu récupères 7 jours de repas et la liste de courses rangée par
              rayon. Les paquets sont comptés entiers, parce qu'en magasin personne ne vend 80 g de
              lentilles.
            </p>
            <PriceDisclaimer className="mt-6 hidden xl:flex" />
          </>
        }
        aside={
          <>
            <PriceDisclaimer className="mt-4 xl:hidden" />
            <Suspense fallback={null}>
              <MenuCounter className="mt-4 justify-center xl:justify-start" />
            </Suspense>
          </>
        }
      />

      <PhilosophyIntro />

      <section aria-labelledby="menus-types" className="container-zen pb-16">
        <p className="kicker">pas envie de remplir le formulaire ?</p>
        <h2 id="menus-types" className="mt-2 text-3xl sm:text-4xl">
          Trois semaines déjà faites
        </h2>
        <p className="text-zen-ink mt-3 mb-8 max-w-2xl">
          Clique sur celle qui te ressemble, regarde la liste de courses, garde ce qui te plaît.
        </p>
        <SampleMenus />
        <p className="mt-6">
          <Link
            href="/menu-semaine"
            className="text-zen-green-dark font-semibold underline underline-offset-3"
          >
            Voir tous les menus tout faits
          </Link>{" "}
          (étudiant, végétarien, sans four, famille…)
        </p>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="derniers-articles" className="bg-zen-cream/60">
          <div className="container-zen py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="derniers-articles" className="text-3xl sm:text-4xl">
                Derniers articles
              </h2>
              <Button asChild variant="link">
                <Link href="/conseils">
                  Tout lire <ArrowRight aria-hidden />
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
        <Suspense fallback={null}>
          <WeekMenuCounter className="mt-12 justify-center" />
        </Suspense>
      </div>
    </>
  );
}
