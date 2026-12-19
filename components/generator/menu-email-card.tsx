import { EmailForm } from "@/components/email/email-form";

/** Encart d'inscription sous le résultat (pas de pop-up). Le générateur reste sans inscription. */
export function MenuEmailCard({ code }: { code: string }) {
  return (
    <section
      aria-labelledby="menu-dimanche"
      className="bg-zen-mint grid gap-6 rounded-[1.75rem] p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-10"
    >
      <div>
        <p className="kicker">tous les dimanches</p>
        <h2 id="menu-dimanche" className="mt-2 text-2xl leading-tight sm:text-3xl">
          Reçois un nouveau menu pas cher chaque dimanche
        </h2>
        <p className="text-zen-ink mt-2 text-[15px]">
          Le menu, la liste de courses et les prix du moment, dans ta boîte mail. Le générateur
          reste gratuit et sans inscription.
        </p>
      </div>
      <EmailForm
        source="menu"
        menuCode={code}
        submitLabel="Je m'inscris"
        consentLabel="J'accepte de recevoir le menu du dimanche et les conseils de Tenir le mois par email."
      />
    </section>
  );
}
