import { cacheLife } from "next/cache";
import { counterToDisplay, formatCounter, readCounts } from "@/lib/menu-counter";
import { cn } from "@/lib/utils";

/**
 * Les deux totaux, lus ensemble et mis en cache une heure (profil « hours ») : la base est
 * interrogée au plus une fois par heure, quel que soit le nombre de visites.
 */
async function getCounts() {
  "use cache";
  cacheLife("hours");
  return readCounts();
}

function Counter({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <p className={cn("text-zen-ink flex items-baseline gap-2", className)}>
      <span className="font-display text-zen-green-dark text-2xl font-semibold tabular-nums">
        {formatCounter(value)}
      </span>
      <span className="font-hand text-zen-green inline-block -rotate-1 text-xl leading-none">
        {label}
      </span>
    </p>
  );
}

/** Sous le générateur. Rien ne s'affiche sous 300 menus, ni si la base n'est pas configurée. */
export async function MenuCounter({ className }: { className?: string }) {
  const count = counterToDisplay((await getCounts()).menus);
  if (count === null) return null;
  return <Counter value={count} label="menus déjà préparés ici" className={className} />;
}

/** En bas de l'accueil. Mêmes règles : rien sous 300 visites. */
export async function VisitCounter({ className }: { className?: string }) {
  const count = counterToDisplay((await getCounts()).visits);
  if (count === null) return null;
  return <Counter value={count} label="visites depuis l'ouverture du site" className={className} />;
}
