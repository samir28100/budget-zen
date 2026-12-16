import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { PrintButton } from "@/components/ui/print-button";

// Page réservée aux inscrits : on y arrive par le lien de la page de confirmation.
export const metadata: Metadata = {
  title: "Ta checklist des abonnements",
  robots: { index: false, follow: false },
};

const categories: { title: string; items: string[] }[] = [
  {
    title: "Écrans et loisirs",
    items: [
      "Plateformes de streaming vidéo (films, séries, sport)",
      "Musique en streaming, livres audio",
      "Abonnements de jeux vidéo, stockage en ligne",
      "Presse et magazines en ligne",
    ],
  },
  {
    title: "Téléphone et internet",
    items: [
      "Forfait mobile : as-tu vraiment besoin de tout ce volume de données ?",
      "Box internet : options TV, bouquets, téléphone fixe inutilisé",
      "Assurance ou option « casse » sur le téléphone",
    ],
  },
  {
    title: "Maison et assurances",
    items: [
      "Assurance habitation et auto : quand as-tu comparé pour la dernière fois ?",
      "Assurances en double (carte bancaire, assurance scolaire, extension de garantie)",
      "Contrat d'énergie : option, puissance du compteur, offre",
      "Frais et cotisations de la banque (carte, tenue de compte, options)",
    ],
  },
  {
    title: "Achats et petits plaisirs",
    items: [
      "Box par abonnement (beauté, repas, café, croquettes…)",
      "Livraison illimitée et cartes de fidélité payantes",
      "Applis payées sur le téléphone (vérifie dans les réglages du store)",
    ],
  },
  {
    title: "Sport et bien-être",
    items: [
      "Salle de sport, club, appli de coaching",
      "Applis de méditation, de régime, de rencontre",
    ],
  },
];

const reflexes = [
  "Résilie depuis ton espace client : pour un contrat souscrit en ligne, un bouton de résiliation en quelques clics est obligatoire en France.",
  "Pour une box, une assurance ou un forfait, appelle et annonce que tu veux partir : on te propose souvent un meilleur prix.",
  "Note la date de fin de chaque abonnement d'essai dans ton agenda le jour même où tu t'inscris.",
  "Garde un seul abonnement streaming à la fois et change de plateforme chaque mois.",
  "Vérifie ton relevé le mois suivant : l'abonnement résilié ne doit plus apparaître.",
];

export default function ChecklistAbonnementsPage() {
  return (
    <>
      <PageHeader kicker="ta checklist" title="La checklist des abonnements">
        Prends ton dernier relevé bancaire et 15 minutes. Pour chaque ligne qui revient tous les
        mois, pose-toi une seule question :{" "}
        <strong>est-ce que je l'ai vraiment utilisé le mois dernier ?</strong>
      </PageHeader>

      <div className="container-zen py-10 sm:py-12">
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <PrintButton />
          <p className="text-zen-ink text-sm">
            Astuce : dans la fenêtre d'impression, choisis « Enregistrer en PDF » pour la garder.
          </p>
        </div>

        <section aria-labelledby="liste" className="mt-10">
          <h2 id="liste" className="text-2xl">
            1. Coche ce que tu paies
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {categories.map((c) => (
              <div key={c.title} className="bg-zen-cream break-inside-avoid rounded-2xl p-5">
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <ul className="mt-3 space-y-2">
                  {c.items.map((item) => (
                    <li key={item} className="text-zen-ink flex gap-3">
                      <span
                        aria-hidden
                        className="border-zen-ink/40 mt-1 size-4 shrink-0 rounded border"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="question" className="mt-12 break-inside-avoid">
          <h2 id="question" className="text-2xl">
            2. Pour chacun, trois questions
          </h2>
          <ol className="text-zen-ink mt-4 list-decimal space-y-2 pl-6">
            <li>Est-ce que je l'ai utilisé le mois dernier ? Si non, je résilie.</li>
            <li>
              Est-ce que je paie deux fois la même chose (deux assurances, deux plateformes) ?
            </li>
            <li>Est-ce que je peux le payer moins cher en appelant ou en changeant d'offre ?</li>
          </ol>
        </section>

        <section aria-labelledby="reflexes" className="mt-12 break-inside-avoid">
          <h2 id="reflexes" className="text-2xl">
            3. Les bons réflexes pour résilier ou renégocier
          </h2>
          <ul className="text-zen-ink mt-4 list-disc space-y-2 pl-6">
            {reflexes.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tableau" className="mt-12 break-inside-avoid">
          <h2 id="tableau" className="text-2xl">
            4. Note ce que tu économises
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left">
              <thead>
                <tr className="border-zen-ink/30 border-b-2">
                  <th className="py-2 pr-4">Abonnement</th>
                  <th className="py-2 pr-4">Prix par mois</th>
                  <th className="py-2 pr-4">Résilié ou renégocié ?</th>
                  <th className="py-2">Gagné sur un an</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="border-zen-ink/20 h-11 border-b">
                    <td />
                    <td />
                    <td />
                    <td />
                  </tr>
                ))}
                <tr className="h-11 font-semibold">
                  <td colSpan={3}>Total</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-zen-ink mt-12 max-w-2xl print:hidden">
          Tu veux aller plus loin ? Le <Link href="/kit">kit Tenir le mois</Link> contient aussi le
          tableau de budget et le défi 30 jours.
        </p>
      </div>
    </>
  );
}
