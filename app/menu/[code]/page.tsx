import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { notFound } from "next/navigation";
import { decodeInput, generateWeek } from "@/lib/generator";
import { sampleMenuCodes, sampleMenuForCode } from "@/lib/sample-menus";
import { formatPeople } from "@/lib/format";
import { WeekResult } from "@/components/generator/week-result";
import { ImpossibleBudget } from "@/components/generator/impossible-budget";
import { AnotherWeekLink } from "@/components/generator/another-week-link";
import { MenuEmailCard } from "@/components/generator/menu-email-card";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return sampleMenuCodes.map((code) => ({ code }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[code]">): Promise<Metadata> {
  const { code } = await params;
  const input = decodeInput(code);
  if (!input) return {};
  const people = formatPeople(input.adults, input.children);
  // Un menu type a sa propre page à adresse lisible : c'est elle que Google doit indexer.
  const sample = sampleMenuForCode(code);
  if (sample) {
    return pageMetadata({
      title: `Menu de la semaine à ${input.budget} € pour ${people}`,
      description: sample.intro,
      path: `/menu-semaine/${sample.slug}`,
    });
  }
  return {
    ...pageMetadata({
      title: `Menu de la semaine à ${input.budget} € pour ${people}`,
      description: `Menu pas cher pour ${people} : 7 jours de repas, la liste de courses par rayon et le coût par portion, pour ${input.budget} € de courses par semaine.`,
      path: `/menu/${code}`,
    }),
    // Des milliers de combinaisons possibles : seuls les menus types sont indexés.
    robots: { index: false, follow: true },
  };
}

export default async function MenuPage({ params }: PageProps<"/menu/[code]">) {
  const { code } = await params;
  const input = decodeInput(code);
  if (!input) notFound();
  const result = generateWeek(input);

  return (
    <div className="container-zen py-10 sm:py-14">
      {result.ok ? (
        <WeekResult
          headingLevel="h1"
          result={result}
          actions={
            <>
              <Button asChild variant="accent">
                <a href={`/menu/${code}/pdf`} download>
                  <Download aria-hidden /> Télécharger en PDF
                </a>
              </Button>
              <AnotherWeekLink input={input} />
              <Button
                asChild
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/#generateur">Changer mes réglages</Link>
              </Button>
            </>
          }
          footer={<MenuEmailCard code={code} />}
        />
      ) : (
        <ImpossibleBudget failure={result} />
      )}
    </div>
  );
}
