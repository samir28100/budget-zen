import Link from "next/link";
import { nav } from "@/lib/site";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="border-border/70 sticky top-0 z-40 border-b bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <a
        href="#contenu"
        className="focus:shadow-lift sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      <div className="container-zen flex h-16 items-center justify-between">
        <Logo variant="horizontal" compactOnSmallScreens />
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-zen-ink hover:bg-zen-mint/60 hover:text-zen-green-dark rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap xl:px-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/checklist-gratuite"
                className="bg-zen-yellow text-zen-ink ml-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap hover:bg-[#e0a800]"
              >
                Checklist gratuite
              </Link>
            </li>
          </ul>
        </nav>
        <MobileNav />
      </div>
    </header>
  );
}
