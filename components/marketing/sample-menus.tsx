import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { encodeInput, generateWeek } from "@/lib/generator";
import { sampleMenus } from "@/lib/sample-menus";
import { formatEuros } from "@/lib/utils";

export function SampleMenus() {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {sampleMenus.map((menu) => {
        const r = generateWeek(menu.input);
        if (!r.ok) return null;
        const dishes = r.dishes.slice(0, 3).map((d) => d.recipeName);
        return (
          <li key={menu.title}>
            <article className="group border-border shadow-soft hover:shadow-lift relative flex h-full flex-col rounded-2xl border bg-white p-5 transition-shadow">
              <h3 className="text-xl">
                <Link
                  href={`/menu/${encodeInput(menu.input)}`}
                  className="after:absolute after:inset-0"
                >
                  {menu.title}
                </Link>
              </h3>
              <p className="text-zen-gray mt-1 text-sm">{menu.description}</p>
              <p className="text-zen-green-dark mt-4 text-3xl font-extrabold">
                {formatEuros(r.total)}
                <span className="text-zen-gray ml-1 text-sm font-semibold">estimés</span>
              </p>
              <ul className="text-zen-ink mt-3 flex-1 space-y-1 text-sm">
                {dishes.map((d) => (
                  <li key={d}>• {d}</li>
                ))}
                <li className="text-zen-gray">
                  et {r.dishes.length - dishes.length} autre
                  {r.dishes.length - dishes.length > 1 ? "s" : ""} plat
                  {r.dishes.length - dishes.length > 1 ? "s" : ""}
                </li>
              </ul>
              <p className="text-zen-green-dark mt-4 inline-flex items-center gap-1 font-semibold group-hover:underline">
                Voir le menu et la liste <ArrowRight className="size-4" aria-hidden />
              </p>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
