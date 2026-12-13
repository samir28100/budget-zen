import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/content";
import { cn } from "@/lib/utils";

export function CategoryNav({ current }: { current?: Category }) {
  const items: { href: string; label: string; active: boolean }[] = [
    { href: "/conseils", label: "Tous", active: !current },
    ...(Object.keys(CATEGORIES) as Category[]).map((c) => ({
      href: `/conseils/categorie/${c}`,
      label: CATEGORIES[c],
      active: current === c,
    })),
  ];
  return (
    <nav aria-label="Catégories">
      <ul className="flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              aria-current={i.active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold",
                i.active
                  ? "border-primary bg-primary text-white"
                  : "border-input text-zen-green-dark hover:bg-zen-mint/60 bg-white",
              )}
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
