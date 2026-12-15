"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActive, nav } from "@/lib/site";

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigation principale" className="hidden lg:block">
      <ul className="border-border/80 shadow-soft flex items-center gap-0.5 rounded-full border bg-white/80 p-1">
        {nav.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors xl:px-4",
                  active
                    ? "bg-zen-green-dark text-white"
                    : "text-zen-ink hover:bg-zen-mint hover:text-zen-green-dark",
                )}
              >
                {item.label}
              </Link>
              {"isNew" in item && item.isNew && !active && (
                <span
                  aria-hidden
                  className="font-hand text-zen-green pointer-events-none absolute -top-3 -right-1 rotate-6 text-base leading-none"
                >
                  nouveau !
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
