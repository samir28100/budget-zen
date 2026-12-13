export const site = {
  name: "Budget Zen",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Des menus à ton budget réel, des listes de courses chiffrées et des conseils concrets pour finir le mois plus sereinement.",
  locale: "fr_FR",
  kitUrl: "https://payhip.com/b/P5lVT",
  kitPrice: "8,99 €",
  social: {
    tiktok: "https://www.tiktok.com/@z.budget",
    instagram: "https://www.instagram.com/z.budget",
  },
  /** Mois du relevé de prix affiché sous le générateur. À mettre à jour avec les vrais relevés. */
  pricesMonth: "décembre 2026",
} as const;

export const nav = [
  { href: "/", label: "Générateur" },
  { href: "/conseils", label: "Conseils" },
  { href: "/mon-budget-en-vrai", label: "Mon budget en vrai" },
  { href: "/kit", label: "Le kit" },
] as const;
