import Link from "next/link";
import { DesktopNav } from "./desktop-nav";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="bg-paper/85 supports-[backdrop-filter]:bg-paper/70 border-zen-green/10 sticky top-0 z-40 border-b backdrop-blur-md">
      <a
        href="#contenu"
        className="focus:shadow-lift sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      <div className="container-zen flex h-16 items-center justify-between gap-4 lg:h-20">
        <Logo variant="horizontal" compactOnSmallScreens />
        <DesktopNav />
        <Link
          href="/checklist-gratuite"
          className="bg-zen-yellow text-zen-ink hidden rotate-[-1.5deg] rounded-lg px-4 py-2 text-sm font-bold whitespace-nowrap shadow-[2px_2px_0_#1f5c43] transition-transform hover:rotate-0 lg:inline-block"
        >
          La checklist, c'est gratuit
        </Link>
        <MobileNav />
      </div>
    </header>
  );
}
