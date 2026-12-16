import { Check } from "lucide-react";
import { EmailForm } from "@/components/email/email-form";
import { PageHeader } from "@/components/layout/page-header";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Checklist gratuite des abonnements",
  description:
    "Reçois gratuitement la checklist des abonnements à vérifier pour récupérer quelques euros chaque mois.",
  path: "/checklist-gratuite",
});

const inside = [
  "Les abonnements les plus souvent oubliés, rangés par catégorie",
  "Pour chacun : la question à te poser avant de le garder",
  "Les bons réflexes pour résilier ou renégocier",
  "Un mini-tableau pour noter ce que tu économises",
];

export default function ChecklistPage() {
  return (
    <>
      <PageHeader kicker="c'est gratuit" title="La checklist des abonnements">
        Streaming, box, téléphone, salle de sport, assurances… Prends ton dernier relevé et 15
        minutes : il y a de bonnes chances que tu trouves quelque chose à couper.
      </PageHeader>
      <div className="container-zen grid gap-10 py-12 lg:grid-cols-2">
        <section aria-labelledby="dedans">
          <h2 id="dedans" className="text-2xl">
            Ce qu'il y a dedans
          </h2>
          <ul className="mt-5 space-y-3">
            {inside.map((i) => (
              <li key={i} className="text-zen-ink flex gap-3">
                <Check className="text-zen-green mt-0.5 size-5 shrink-0" aria-hidden /> {i}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="recevoir" className="bg-zen-cream rounded-2xl p-6 sm:p-8">
          <h2 id="recevoir" className="text-2xl">
            Reçois-la par email
          </h2>
          <p className="text-zen-ink mt-2 mb-5">
            Je t'envoie d'abord un email pour confirmer ton adresse. Un clic, et ta checklist
            s'ouvre tout de suite.
          </p>
          <EmailForm
            source="checklist"
            submitLabel="Recevoir la checklist"
            consentLabel="J'accepte de recevoir la checklist et les emails de Tenir le mois (1 à 2 par mois)."
          />
        </section>
      </div>
    </>
  );
}
