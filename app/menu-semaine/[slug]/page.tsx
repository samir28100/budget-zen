import Link from "next/link";
import { Download } from "lucide-react";
import { notFound } from "next/navigation";
import { encodeInput, generateWeek } from "@/lib/generator";
import { getSampleMenu, sampleMenus } from "@/lib/sample-menus";
import { WeekResult } from "@/components/generator/week-result";
import { ImpossibleBudget } from "@/components/generator/impossible-budget";
import { AnotherWeekLink } from "@/components/generator/another-week-link";
import { MenuEmailCard } from "@/components/generator/menu-email-card";
import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { formatEuros } from "@/lib/utils";

export function generateStaticParams() {
  return sampleMenus.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/menu-semaine/[slug]">) {
  const { slug } = await params;
  const m = getSampleMenu(slug);
  if (!m) return {};
  return pageMetadata({
    title: `Menu de la semaine à ${m.input.budget} € pour ${m.who} : repas et liste de courses`,
    description: `${m.intro} Liste de courses par rayon et coût par portion inclus.`,
    path: `/menu-semaine/${m.slug}`,
  });
}

export default async function SampleMenuPage({ params }: PageProps<"/menu-semaine/[slug]">) {
  const { slug } = await params;
  const m = getSampleMenu(slug);
  if (!m) notFound();
  const code = encodeInput(m.input);
  const result = generateWeek(m.input);
  const others = sampleMenus.filter((x) => x.slug !== m.slug);

  return (
    <div className="container-zen py-10 sm:py-14">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Menus de la semaine", path: "/menu-semaine" },
          { name: m.title, path: `/menu-semaine/${m.slug}` },
        ])}
      />
      <nav aria-label="Fil d'Ariane" className="text-zen-gray mb-4 text-sm">
        <Link href="/menu-semaine" className="hover:underline">
          Menus de la semaine
        </Link>{" "}
        › {m.title}
      </nav>
      <h1 className="max-w-3xl text-[2.1rem] leading-[1.08] sm:text-5xl">
        Menu de la semaine à {m.input.budget} € pour {m.who}
      </h1>
      <p className="text-zen-ink mt-4 mb-8 max-w-3xl text-lg">{m.intro}</p>
      {result.ok ? (
        <WeekResult
          result={result}
          actions={
            <>
              <Button asChild variant="accent">
                <a href={`/menu/${code}/pdf`} download>
                  <Download aria-hidden /> Télécharger en PDF
                </a>
              </Button>
              <AnotherWeekLink input={m.input} />
              <Button
                asChild
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/#generateur">Faire le mien</Link>
              </Button>
            </>
          }
          footer={<MenuEmailCard code={code} />}
        />
      ) : (
        <ImpossibleBudget failure={result} />
      )}
      <section aria-labelledby="autres-menus" className="mt-16">
        <h2 id="autres-menus" className="text-3xl">
          D'autres menus de la semaine pas chers
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((x) => (
            <li key={x.slug}>
              <Link
                href={`/menu-semaine/${x.slug}`}
                className="border-border hover:bg-zen-mint/60 block h-full rounded-xl border bg-white p-4"
              >
                <span className="font-semibold">{x.title}</span>
                <span className="text-zen-gray mt-1 block text-sm">{x.description}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-zen-ink mt-6 text-sm">
          Fin de mois serrée ?{" "}
          <Link
            href="/fin-de-mois"
            className="text-zen-green-dark font-semibold underline underline-offset-3"
          >
            Le mode fin de mois
          </Link>{" "}
          part de ce qu'il te reste et compte tes placards à {formatEuros(0)}.
        </p>
      </section>
    </div>
  );
}
