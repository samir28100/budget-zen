import { EmailForm } from "@/components/email/email-form";

export function MenuEmailCard({ code }: { code: string }) {
  return (
    <div className="bg-zen-cream rounded-2xl p-5 lg:sticky lg:top-24">
      <h3 className="text-lg">Recevoir ma liste de courses par email</h3>
      <p className="text-zen-ink mt-1 mb-4 text-sm">
        Pratique pour l'avoir sous la main au magasin. On t'envoie le menu et la liste, plus nos
        meilleurs conseils budget (1 à 2 emails par mois).
      </p>
      <EmailForm
        source="menu"
        menuCode={code}
        submitLabel="Recevoir ma liste"
        consentLabel="J'accepte de recevoir ma liste de courses et les emails de Tenir le mois."
      />
    </div>
  );
}
