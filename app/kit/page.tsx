import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { kitItems } from "@/components/marketing/kit-block";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `Le kit Tenir le mois : tableau de budget, défi 30 jours et checklist (${site.kitPrice})`,
  description:
    "Un tableau de budget pour Google Sheets ou Excel, un défi de 30 jours pour économiser 300 € et la checklist des abonnements.",
  path: "/kit",
});

const details = [
  {
    title: "Le tableau de budget (Google Sheets ou Excel)",
    points: [
      "Tu notes tes revenus et tes dépenses fixes une seule fois.",
      "Tu ajoutes tes dépenses au fil du mois, il calcule ce qu'il te reste.",
      "Les catégories sont déjà prêtes, tu peux les adapter.",
    ],
  },
  {
    title: "Le défi 30 jours pour économiser 300 €",
    points: [
      "Un petit geste par jour, cinq minutes maximum.",
      "Un suivi pour voir ta cagnotte grandir.",
      "Pas de « vends ta voiture » : des défis faisables avec un petit budget.",
    ],
  },
  {
    title: "La checklist des abonnements",
    points: [
      "La liste des abonnements à passer en revue, un par un.",
      "Pour chacun : le garder, le changer ou le résilier.",
      "Souvent, on retrouve au moins un prélèvement qu'on avait oublié.",
    ],
  },
];

const faq = [
  {
    q: "Comment je reçois le kit ?",
    a: "Le paiement se fait sur Payhip. Tu reçois les fichiers par email et tu peux les télécharger tout de suite.",
  },
  {
    q: "J'ai besoin d'Excel ?",
    a: "Non : le tableau marche aussi avec Google Sheets, gratuit avec un compte Google.",
  },
  {
    q: "C'est un abonnement ?",
    a: `Non, c'est un achat unique de ${site.kitPrice}.`,
  },
];

export default function KitPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Kit Tenir le mois",
          description:
            "Tableau de budget, défi 30 jours pour économiser 300 € et checklist des abonnements.",
          brand: { "@type": "Brand", name: site.name },
          offers: {
            "@type": "Offer",
            price: "8.99",
            priceCurrency: "EUR",
            url: site.kitUrl,
            availability: "https://schema.org/InStock",
          },
        }}
      />
      <PageHeader
        kicker="le kit Tenir le mois"
        title="Un tableur, un défi, une checklist. Et c'est tout."
      >
        Le tableur te montre où part ton argent. Le défi t'aide à mettre 300 € de côté en un mois.
        La checklist sert à faire le ménage dans tes abonnements.
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button asChild variant="accent" size="lg">
            <a href={site.kitUrl}>Obtenir le kit pour {site.kitPrice}</a>
          </Button>
          <span className="text-zen-ink text-sm">
            Paiement sur Payhip, fichiers envoyés tout de suite
          </span>
        </div>
      </PageHeader>

      <div className="container-zen space-y-16 py-14">
        <section aria-labelledby="contenu-kit">
          <h2 id="contenu-kit" className="text-3xl">
            Ce que tu reçois
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {details.map((d, i) => {
              const Icon = kitItems[i].icon;
              return (
                <li
                  key={d.title}
                  className="border-border shadow-soft rounded-2xl border bg-white p-6"
                >
                  <Icon className="text-zen-green size-8" aria-hidden />
                  <h3 className="mt-4 text-lg">{d.title}</h3>
                  <ul className="text-zen-ink mt-3 space-y-2 text-sm">
                    {d.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <Check className="text-zen-green mt-0.5 size-4 shrink-0" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="faq" className="max-w-3xl">
          <h2 id="faq" className="text-3xl">
            Tu te demandes peut-être
          </h2>
          <div className="mt-6 space-y-3">
            {faq.map((f) => (
              <details
                key={f.q}
                className="border-border open:shadow-soft rounded-xl border bg-white p-4"
              >
                <summary className="text-zen-green-dark cursor-pointer font-semibold">
                  {f.q}
                </summary>
                <p className="text-zen-ink mt-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-zen-cream rounded-3xl p-8 text-center">
          <h2 className="text-2xl sm:text-3xl">
            8,99 €, c'est souvent moins qu'un abonnement qu'on a oublié.
          </h2>
          <Button asChild variant="accent" size="lg" className="mt-5">
            <a href={site.kitUrl}>Obtenir le kit pour {site.kitPrice}</a>
          </Button>
        </section>
      </div>
    </>
  );
}
