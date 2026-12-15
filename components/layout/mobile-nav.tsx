"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { isActive, nav, site } from "@/lib/site";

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
    // Bloque le défilement de la page tant que le menu couvre l'écran.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="menu-mobile"
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors",
          open
            ? "bg-zen-green-dark border-zen-green-dark text-white"
            : "border-zen-green/25 text-zen-green-dark bg-white",
        )}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        <span>{open ? "Fermer" : "Menu"}</span>
      </button>
      {/* Rendu dans <body> : le flou de l'en-tête (backdrop-filter) piégerait un élément « fixed ». */}
      {open &&
        createPortal(
          <nav
            id="menu-mobile"
            aria-label="Navigation principale"
            className="bg-paper animate-menu-in fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto"
          >
            <div className="container-zen flex min-h-full flex-col pt-4 pb-8">
              <ol>
                {nav.map((item, i) => {
                  const active = isActive(item.href, pathname);
                  return (
                    <li key={item.href} className="border-zen-green/15 border-b">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className="group flex items-baseline gap-4 py-4"
                      >
                        <span className="text-zen-gray w-6 shrink-0 text-sm font-semibold tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="font-display text-zen-green-dark block text-[1.7rem] leading-tight font-semibold">
                            <span className={cn(active && "marker")}>{item.label}</span>
                            {"isNew" in item && item.isNew && (
                              <span className="font-hand text-zen-green ml-2 inline-block -rotate-3 text-lg font-normal">
                                nouveau
                              </span>
                            )}
                          </span>
                          <span className="text-zen-gray mt-0.5 block text-sm">{item.hint}</span>
                        </span>
                        <ArrowRight
                          className="text-zen-green size-5 shrink-0 self-center transition-transform group-hover:translate-x-1"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ol>

              <Link
                href="/checklist-gratuite"
                className="bg-zen-yellow text-zen-ink mt-8 block rotate-[-1deg] rounded-xl px-5 py-4 shadow-[3px_3px_0_#1f5c43]"
              >
                <span className="block text-lg font-bold">La checklist des abonnements</span>
                <span className="text-sm">
                  Gratuite, par email. 15 minutes pour trouver quoi couper.
                </span>
              </Link>

              <div className="text-zen-green-dark mt-auto flex items-center gap-5 pt-10 text-sm font-semibold">
                <a href={site.social.tiktok} className="underline underline-offset-4">
                  TikTok
                </a>
                <a href={site.social.instagram} className="underline underline-offset-4">
                  Instagram
                </a>
              </div>
            </div>
          </nav>,
          document.body,
        )}
    </div>
  );
}
