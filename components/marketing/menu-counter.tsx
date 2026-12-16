import { cacheLife } from "next/cache";
import { counterToDisplay, formatCounter, readMenuCount } from "@/lib/menu-counter";
import { cn } from "@/lib/utils";

/**
 * Le compteur public, sous le générateur. Le chiffre est mis en cache une heure
 * (profil « hours » : relu au plus une fois par heure), pour ne pas interroger la base à chaque
 * visite. Rien ne s'affiche sous 300 menus, ni si la base n'est pas configurée.
 */
export async function MenuCounter({ className }: { className?: string }) {
  "use cache";
  cacheLife("hours");
  const count = counterToDisplay(await readMenuCount());
  if (count === null) return null;
  return (
    <p className={cn("text-zen-ink flex items-baseline gap-2", className)}>
      <span className="font-display text-zen-green-dark text-2xl font-semibold tabular-nums">
        {formatCounter(count)}
      </span>
      <span className="font-hand text-zen-green inline-block -rotate-1 text-xl leading-none">
        menus déjà préparés ici
      </span>
    </p>
  );
}
