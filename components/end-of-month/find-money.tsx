import Link from "next/link";
import { ArrowUpRight, Landmark, PhoneCall, Scissors } from "lucide-react";

/**
 * « Trouver de l'argent cette semaine » : trois gestes concrets, sans promesse chiffrée.
 * Les liens externes pointent vers des sites publics officiels.
 */
const actions = [
  {
    icon: Scissors,
    title: "Coupe un abonnement aujourd'hui",
    body: (
      <>
        Ouvre tes relevés des 30 derniers jours et cherche les prélèvements que tu as oubliés :
        streaming, appli, salle de sport, option bancaire, assurance de téléphone. Depuis juin 2023,
        un contrat souscrit en ligne doit pouvoir se résilier en ligne, en quelques clics (cherche
        le bouton « Résilier votre contrat »).
      </>
    ),
    link: { href: "/checklist-gratuite", label: "La checklist des abonnements", external: false },
  },
  {
    icon: PhoneCall,
    title: "Appelle avant l'impayé, pas après",
    body: (
      <>
        Énergie, téléphone, loyer, crédit : un échéancier se demande au téléphone, et c'est bien
        plus simple avant la date de prélèvement qu'après un rejet. Et un prélèvement rejeté, ce
        sont des frais bancaires en plus, que tu peux éviter.
      </>
    ),
  },
  {
    icon: Landmark,
    title: "Vérifie que tu touches tout ce à quoi tu as droit",
    body: (
      <>
        Prime d'activité, APL, complémentaire santé solidaire… Le simulateur officiel de l'État te
        dit en quelques minutes ce que tu pourrais demander. Et si c'est vraiment serré, le CCAS de
        ta mairie peut accorder une aide d'urgence : tu peux l'appeler, c'est fait pour ça.
      </>
    ),
    link: {
      href: "https://www.mesdroitssociaux.gouv.fr/",
      label: "Le simulateur mesdroitssociaux.gouv.fr",
      external: true,
    },
  },
];

export function FindMoney({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <section aria-labelledby="trouver-argent" className="bg-zen-cream/60 rounded-2xl p-5 sm:p-8">
      <H id="trouver-argent" className="text-2xl sm:text-3xl">
        Trouver de l'argent cette semaine
      </H>
      <p className="text-zen-ink mt-2 max-w-2xl">
        Manger pour pas cher, ça aide. Mais une bonne partie de l'argent part ailleurs, dans des
        prélèvements qu'on ne regarde plus. Trois choses à faire avant la paie.
      </p>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {actions.map(({ icon: Icon, title, body, link }, i) => (
          <li key={title} className="flex flex-col rounded-xl bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="bg-zen-mint text-zen-green-dark inline-flex size-10 shrink-0 items-center justify-center rounded-full">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-zen-gray text-sm font-bold">Étape {i + 1}</span>
            </div>
            <p className="text-zen-green-dark mt-3 text-lg font-bold">{title}</p>
            <p className="text-zen-ink mt-2 text-sm">{body}</p>
            {link &&
              (link.external ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zen-green-dark mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold underline underline-offset-3"
                >
                  {link.label} <ArrowUpRight className="size-4" aria-hidden />
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              ) : (
                <Link
                  href={link.href}
                  className="text-zen-green-dark mt-auto pt-4 text-sm font-semibold underline underline-offset-3"
                >
                  {link.label}
                </Link>
              ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
