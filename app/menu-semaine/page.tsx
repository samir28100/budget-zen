import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { generateWeek } from "@/lib/generator";
import { sampleMenus } from "@/lib/sample-menus";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { formatEuros } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Menus de la semaine pas chers : de 20 € à 60 €, avec la liste de courses",
  description:
    "Des menus de la semaine pas chers déjà calculés : étudiant à 20 €, solo à 30 €, couple à 40 €, famille à 30 ou 60 €, végétarien, sans four. Repas, liste de courses et prix.",
  path: "/menu-semaine",
});

export default function SampleMenusPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Menus de la semaine", path: "/menu-semaine" }])} />
      <PageHeader kicker="menus tout faits" title="Menus de la semaine pas chers">
        Choisis la situation qui te ressemble : tu as les repas de la semaine, la liste de courses
        rangée par rayon et le prix estimé. Aucun ne te va ?{" "}
        <Link href="/#generateur" className="font-semibold underline underline-offset-3">
          Fais le tien
        </Link>{" "}
        en 30 secondes.
      </PageHeader>
      <div className="container-zen py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleMenus.map((m) => {
            const r = generateWeek(m.input);
            return (
              <li key={m.slug}>
                <Link
                  href={`/menu-semaine/${m.slug}`}
                  className="border-border shadow-soft hover:shadow-lift flex h-full flex-col rounded-2xl border bg-white p-5 transition-shadow"
                >
                  <h2 className="text-xl">{m.title}</h2>
                  <p className="text-zen-gray mt-1 text-sm">{m.description}</p>
                  {r.ok && (
                    <p className="text-zen-green-dark mt-4 text-2xl font-extrabold">
                      {formatEuros(r.total)}
                      <span className="text-zen-gray ml-1 text-sm font-semibold">estimés</span>
                    </p>
                  )}
                  <p className="text-zen-ink mt-3 flex-1 text-sm">{m.intro}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
