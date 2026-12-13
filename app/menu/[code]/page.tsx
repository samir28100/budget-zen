import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { decodeInput, generateWeek } from "@/lib/generator";
import { sampleMenuCodes } from "@/lib/sample-menus";
import { formatPeople } from "@/lib/format";
import { WeekResult } from "@/components/generator/week-result";
import { ImpossibleBudget } from "@/components/generator/impossible-budget";
import { AnotherWeekLink } from "@/components/generator/another-week-link";
import { MenuEmailCard } from "@/components/generator/menu-email-card";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return sampleMenuCodes.map((code) => ({ code }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[code]">): Promise<Metadata> {
  const { code } = await params;
  const input = decodeInput(code);
  if (!input) return {};
  return {
    title: `Menu de la semaine à ${input.budget} € pour ${formatPeople(input.adults, input.children)}`,
    description: `7 jours de repas, la liste de courses par rayon et le coût par portion, pour ${input.budget} € par semaine.`,
    // Des milliers de combinaisons possibles : seuls les menus types sont indexés.
    robots: sampleMenuCodes.includes(code) ? undefined : { index: false, follow: true },
    alternates: { canonical: `/menu/${code}` },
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
