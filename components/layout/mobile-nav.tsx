"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/lib/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Referme le menu à chaque changement de page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="menu-mobile"
        className="text-zen-green-dark hover:bg-zen-mint/60 inline-flex size-11 items-center justify-center rounded-full"
      >
        {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
      </button>
      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale"
          className="border-border shadow-lift absolute inset-x-0 top-16 border-b bg-white"
        >
          <ul className="container-zen flex flex-col py-3">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-zen-ink hover:bg-zen-mint/60 block rounded-xl px-3 py-3 text-base font-semibold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/checklist-gratuite"
                className="bg-zen-yellow text-zen-ink block rounded-xl px-3 py-3 text-center text-base font-semibold"
              >
                Checklist gratuite
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
