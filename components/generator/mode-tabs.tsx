import Link from "next/link";
import { CalendarDays, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Les deux outils, présentés comme deux onglets juste au-dessus du formulaire, avec une phrase
 * qui dit à quoi sert l'autre. « Planifier ma semaine » part d'un budget, « Tenir jusqu'à la
 * paie » part de ce qu'il reste sur le compte et dans les placards.
 */
export function ModeTabs({
  active,
  className,
}: {
  active: "semaine" | "fin-de-mois";
  className?: string;
}) {
  const tabs = [
    { key: "semaine", href: "/#generateur", label: "Planifier ma semaine", icon: CalendarDays },
    { key: "fin-de-mois", href: "/fin-de-mois", label: "Tenir jusqu'à la paie", icon: Wallet },
  ] as const;
  return (
    <nav aria-label="Choisir l'outil" className={className}>
      <ul className="grid grid-cols-2 gap-1 rounded-2xl bg-white/70 p-1 shadow-sm">
        {tabs.map(({ key, href, label, icon: Icon }) => {
          const on = key === active;
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-sm leading-tight font-bold sm:text-[15px]",
                  on
                    ? "bg-zen-green-dark text-white shadow-sm"
                    : "text-zen-green-dark hover:bg-white",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-zen-ink mt-2 px-1 text-sm">
        {active === "semaine" ? (
          <>
            Tu as déjà des choses dans tes placards et la paie arrive dans quelques jours{"\u00a0"}?{" "}
            <Link
              href="/fin-de-mois"
              className="text-zen-green-dark font-semibold underline underline-offset-3"
            >
              Tenir jusqu'à la paie
            </Link>{" "}
            part de ce que tu as, jusqu'au jour de la paie.
          </>
        ) : (
          <>
            Tu pars d'un budget pour toute la semaine{"\u00a0"}?{" "}
            <Link
              href="/#generateur"
              className="text-zen-green-dark font-semibold underline underline-offset-3"
            >
              Planifier ma semaine
            </Link>{" "}
            compose tes 7 jours de repas et ta liste de courses.
          </>
        )}
      </p>
    </nav>
  );
}
