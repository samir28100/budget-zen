import { cacheLife } from "next/cache";
import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./logo";

const columns = [
  {
    title: "Le site",
    links: [
      { href: "/", label: "Générateur de menus" },
      { href: "/conseils", label: "Conseils" },
      { href: "/recettes", label: "Recettes" },
      { href: "/mon-budget-en-vrai", label: "Mon budget en vrai" },
      { href: "/philosophie", label: "Pourquoi ce site" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { href: "/kit", label: "Le kit" },
      { href: "/checklist-gratuite", label: "Checklist gratuite" },
    ],
  },
  {
    title: "Le reste",
    links: [
      { href: "/mentions-legales", label: "Mentions légales" },
      { href: "/confidentialite", label: "Confidentialité" },
    ],
  },
];

async function currentYear() {
  "use cache";
  // Une fois par heure suffit. Sans durée explicite, ce cache (15 min par défaut) faisait
  // régénérer toutes les pages, et donc relire le compteur de menus, tous les quarts d'heure.
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  return (
    <footer className="bg-zen-mint mt-20">
      <div className="container-zen grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo variant="vertical" size="sm" />
          <p className="text-zen-ink mt-3 max-w-xs text-sm">
            Des menus qui rentrent dans ton budget, et de quoi tenir jusqu'au 30.
          </p>
          <div className="mt-4 flex gap-4 text-sm font-semibold">
            <a
              href={site.social.tiktok}
              className="text-zen-green-dark underline-offset-4 hover:underline"
            >
              TikTok
            </a>
            <a
              href={site.social.instagram}
              className="text-zen-green-dark underline-offset-4 hover:underline"
            >
              Instagram
            </a>
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-zen-green-dark text-sm font-bold">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-zen-ink text-sm underline-offset-4 hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-zen-green/15 border-t">
        <p className="container-zen text-zen-ink py-5 text-xs">
          © {year} Tenir le mois. Les prix sont des moyennes : vérifie en rayon.
        </p>
      </div>
    </footer>
  );
}
