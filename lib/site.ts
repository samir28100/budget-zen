export const site = {
  name: "Tenir le mois",
  /** Adresse publique. En production, NEXT_PUBLIC_SITE_URL doit valoir https://www.tenirlemois.fr. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  domain: "tenirlemois.fr",
  description:
    "Ton menu de la semaine calculé sur le budget que tu as vraiment, la liste de courses chiffrée au paquet près, et de quoi tenir jusqu'à la paie.",
  locale: "fr_FR",
  kitUrl: "https://payhip.com/b/P5lVT",
  kitPrice: "8,99 €",
  social: {
    tiktok: "https://www.tiktok.com/@z.budget",
    instagram: "https://www.instagram.com/z.budget",
    facebook: "https://www.facebook.com/profile.php?id=61597475708416",
    reddit: "https://www.reddit.com/user/Tenirlemois/",
  },
} as const;

/**
 * « Mon budget en vrai » est fermé temporairement : la rubrique affiche une pancarte
 * « en construction » et les épisodes ne sont plus lisibles ni indexés.
 * Repasser à false pour rouvrir.
 */
export const budgetEnVraiEnConstruction = true;

export const nav = [
  { href: "/", label: "Générateur", hint: "Ton menu de la semaine, selon ton budget" },
  {
    href: "/fin-de-mois",
    label: "Fin de mois",
    hint: "Tenir jusqu'à la paie avec ce qui reste",
    isNew: true,
  },
  { href: "/conseils", label: "Conseils", hint: "Courses, budget, épargne" },
  {
    href: "/mon-budget-en-vrai",
    label: "Mon budget en vrai",
    hint: budgetEnVraiEnConstruction
      ? "En construction, bientôt de retour"
      : "Mes chiffres, tous les mois",
  },
  { href: "/philosophie", label: "Philosophie", hint: "Pourquoi ce site existe" },
  { href: "/kit", label: "Le kit", hint: `Tableur, défi 30 jours, checklist (${site.kitPrice})` },
] as const;

/** Vrai si le lien de menu correspond à la page affichée (ou à une de ses sous-pages). */
export function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/menu/");
  return pathname === href || pathname.startsWith(`${href}/`);
}
