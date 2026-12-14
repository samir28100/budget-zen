import Link from "next/link";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Budget Zen",
    links: [
      { href: "/", label: "Générateur de menus" },
      { href: "/conseils", label: "Conseils" },
      { href: "/recettes", label: "Recettes" },
      { href: "/mon-budget-en-vrai", label: "Mon budget en vrai" },
      { href: "/philosophie", label: "Notre philosophie" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { href: "/kit", label: "Le Kit Budget Zen" },
      { href: "/checklist-gratuite", label: "Checklist gratuite" },
    ],
  },
  {
    title: "Infos",
    links: [
      { href: "/mentions-legales", label: "Mentions légales" },
      { href: "/confidentialite", label: "Confidentialité" },
    ],
  },
];

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  return (
    <footer className="bg-zen-mint mt-20">
      <div className="container-zen grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-zen-green-dark text-xl font-extrabold">Budget Zen</p>
          <p className="text-zen-ink mt-3 max-w-xs text-sm">
            Des menus à ton budget réel et des conseils concrets pour finir le mois plus
            sereinement.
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
          © {year} Budget Zen. Prix indicatifs, à vérifier en magasin.
        </p>
      </div>
    </footer>
  );
}
