import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/ui/print-button";
import { site } from "@/lib/site";

// Page réservée aux inscrits : on y arrive par le lien de la page de confirmation.
export const metadata: Metadata = {
  title: "Ta checklist des abonnements à résilier",
  robots: { index: false, follow: false },
};

const PDF = "/checklist-abonnements-tenir-le-mois.pdf";

const whereToLook = [
  {
    title: "1. Tes relevés bancaires",
    text: "Parcours les 3 derniers mois. Cherche les montants qui reviennent chaque mois, même petits.",
  },
  {
    title: "2. Ton téléphone",
    text: "iPhone : Réglages > ton nom > Abonnements. Android : Google Play > profil > Paiements et abonnements.",
  },
  {
    title: "3. PayPal",
    text: "Paramètres > Paiements > Paiements automatiques. Beaucoup d'abonnements s'y cachent.",
  },
  {
    title: "4. Ta boîte mail",
    text: "Cherche les mots « renouvellement », « abonnement », « facture » et « essai gratuit ».",
  },
];

const tips: [string, string][] = [
  ["Essais gratuits", "dès que tu en commences un, mets un rappel 2 jours avant la fin."],
  ["Rotation", "une seule plateforme de streaming à la fois, et tu changes chaque mois."],
  [
    "Offres famille",
    "partager un abonnement à plusieurs (dans le respect des conditions du service) divise la facture.",
  ],
  [
    "Négocie",
    "au moment de résilier, beaucoup de services proposent une réduction pour te garder.",
  ],
];

const groups: { title: string; items: string[] }[] = [
  {
    title: "Vidéo & musique",
    items: [
      "Netflix",
      "Disney+",
      "Prime Video",
      "Canal+ / autres chaînes",
      "Spotify / Deezer / Apple Music",
      "YouTube Premium",
    ],
  },
  {
    title: "Applis & services en ligne",
    items: [
      "Stockage cloud (iCloud, Google One…)",
      "Applis achetées via l'App Store / Google Play",
      "Logiciels (Canva, Adobe, Microsoft 365…)",
      "Applis de rencontre",
      "Applis sport, méditation, langues",
    ],
  },
  {
    title: "Shopping & livraison",
    items: [
      "Abonnement livraison (Prime, Deliveroo, Uber One…)",
      "Box mensuelles (beauté, food, vin…)",
      "Programmes « premium » de sites marchands",
    ],
  },
  {
    title: "Sport & loisirs",
    items: [
      "Salle de sport",
      "Club, cours, association",
      "Jeux vidéo (Game Pass, PS Plus, Nintendo…)",
      "Presse, magazines, livres audio",
    ],
  },
  {
    title: "Banque, téléphone & assurances",
    items: [
      "Forfait mobile",
      "Box internet",
      "Carte bancaire premium / options du compte",
      "Assurance téléphone ou objet (souvent déjà incluse ailleurs)",
      "Assurances en double (voyage, annulation…)",
    ],
  },
  { title: "Autres abonnements trouvés", items: ["", "", "", ""] },
];

function Box() {
  return <span aria-hidden className="border-zen-ink/40 size-4 shrink-0 rounded border" />;
}

export default function ChecklistAbonnementsPage() {
  return (
    <>
      <PageHeader kicker="tenir le mois · gratuit" title="La checklist des abonnements à résilier">
        Les petits prélèvements de 5, 10 ou 15 € passent inaperçus. Mis bout à bout, ils peuvent
        peser des centaines d'euros par an. Cette checklist t'aide à les retrouver tous et à garder
        uniquement ceux qui comptent.
      </PageHeader>

      <div className="container-zen py-10 sm:py-12">
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <Button asChild>
            <a href={PDF} download>
              <Download aria-hidden /> Télécharger la checklist (PDF)
            </a>
          </Button>
          <PrintButton label="Imprimer cette page" />
        </div>

        <div className="border-zen-green/20 mt-8 max-w-3xl rounded-2xl border bg-white p-5">
          <p className="text-zen-green font-semibold">Le calcul qui fait mal</p>
          <p className="text-zen-ink mt-1">
            Un abonnement à 12,99 € par mois, c'est <strong>155,88 € par an</strong>. Trois
            abonnements oubliés, c'est souvent plus de <strong>400 € par an</strong>.
          </p>
        </div>

        <section aria-labelledby="ou" className="mt-12">
          <h2 id="ou" className="text-2xl">
            Où chercher tes abonnements
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {whereToLook.map((w) => (
              <div
                key={w.title}
                className="border-zen-green/20 bg-zen-mint/40 break-inside-avoid rounded-2xl border p-5"
              >
                <h3 className="text-zen-green font-semibold">{w.title}</h3>
                <p className="text-zen-ink mt-1">{w.text}</p>
              </div>
            ))}
          </div>
          <div className="bg-zen-cream mt-4 break-inside-avoid rounded-2xl p-5">
            <p className="text-zen-green font-semibold">
              La question à se poser pour chaque abonnement
            </p>
            <p className="text-zen-ink mt-1">
              « Si je devais m'y abonner aujourd'hui, est-ce que je le referais ? » Si la réponse
              est non, résilie. Tu pourras toujours te réabonner plus tard si ça te manque vraiment.
            </p>
          </div>
        </section>

        <section aria-labelledby="astuces" className="mt-12 break-inside-avoid">
          <h2 id="astuces" className="text-2xl">
            Astuces
          </h2>
          <ul className="text-zen-ink mt-4 list-disc space-y-2 pl-6">
            {tips.map(([k, v]) => (
              <li key={k}>
                <strong>{k} :</strong> {v}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ma-checklist" className="mt-12">
          <h2 id="ma-checklist" className="text-2xl">
            Ma checklist
          </h2>
          <p className="text-zen-ink mt-2">
            Coche chaque abonnement que tu as, note son prix et prends une décision.
          </p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-zen-green text-white">
                  <th className="px-3 py-2">Abonnement</th>
                  <th className="px-3 py-2">Prix / mois</th>
                  <th className="px-3 py-2">Je l'utilise ?</th>
                  <th className="px-3 py-2">Décision</th>
                  <th className="px-3 py-2">Fait le</th>
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.title} className="break-inside-avoid">
                  <tr className="bg-zen-mint">
                    <th colSpan={5} className="text-zen-green px-3 py-2 font-semibold">
                      {g.title}
                    </th>
                  </tr>
                  {g.items.map((item, i) => (
                    <tr key={`${g.title}-${i}`} className="border-zen-ink/15 h-11 border-b">
                      <td className="px-3 py-2">
                        {item && (
                          <span className="flex items-center gap-2">
                            <Box /> {item}
                          </span>
                        )}
                      </td>
                      <td />
                      <td className="text-zen-ink px-3 whitespace-nowrap">oui · non</td>
                      <td className="text-zen-ink px-3 whitespace-nowrap">garder · résilier</td>
                      <td />
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </section>

        <section aria-labelledby="resultat" className="mt-12 max-w-3xl break-inside-avoid">
          <h2 id="resultat" className="text-2xl">
            Mon résultat
          </h2>
          <dl className="mt-4">
            {[
              ["Total de mes abonnements avant la checklist", "€ / mois"],
              ["Total des abonnements résiliés", "€ / mois"],
              ["Économie sur un an (le chiffre du dessus × 12)", "€ / an"],
            ].map(([label, unit]) => (
              <div
                key={label}
                className="border-zen-ink/15 flex justify-between gap-4 border-b py-3"
              >
                <dt>{label}</dt>
                <dd className="font-semibold">{unit}</dd>
              </div>
            ))}
          </dl>
          <div className="bg-zen-cream mt-5 rounded-2xl p-5">
            <p className="text-zen-green font-semibold">Dernière étape</p>
            <p className="text-zen-ink mt-1">
              Programme dès aujourd'hui un virement automatique vers ton épargne, du même montant
              que ce que tu viens d'économiser. Sinon, cet argent repartira ailleurs sans que tu le
              voies.
            </p>
          </div>
          <p className="text-zen-ink mt-3 text-sm">
            Fais cette checklist tous les 6 mois : les abonnements ont tendance à revenir.
          </p>
        </section>

        <section aria-labelledby="reste" className="mt-14 max-w-3xl print:hidden">
          <h2 id="reste" className="text-2xl">
            Tu as retrouvé de l'argent. Et le reste ?
          </h2>
          <p className="text-zen-ink mt-2">
            Les abonnements, ce n'est qu'une partie des fuites. Les courses, les petits achats, les
            livraisons : c'est souvent là que part la plus grosse somme.
          </p>
          <ul className="text-zen-ink mt-4 list-disc space-y-2 pl-6">
            <li>
              <Link href="/#generateur" className="font-semibold underline">
                Le générateur de menus
              </Link>{" "}
              : tu mets ton budget, tu récupères 7 jours de repas et la liste de courses rangée par
              rayon.
            </li>
            <li>
              <Link href="/fin-de-mois" className="font-semibold underline">
                Le mode fin de mois
              </Link>{" "}
              : tu dis ce qu'il te reste et quand tombe la paie, il te sort les repas jusqu'au jour
              J en partant de tes placards.
            </li>
          </ul>
          <div className="mt-6">
            <Button asChild variant="outline">
              <a href={site.kitUrl}>Découvrir le kit · 8,99 €</a>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
