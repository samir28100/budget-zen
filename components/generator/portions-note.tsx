import Link from "next/link";
import { cn } from "@/lib/utils";

/** Mention discrète sur les portions, avec un lien vers la méthode. Pas de calories affichées. */
export function PortionsNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-zen-gray text-xs", className)}>
      Portions adulte basées sur les repères nutritionnels officiels (PNNS, Anses).{" "}
      <Link href="/portions" className="hover:text-zen-green-dark underline underline-offset-2">
        Comment on calcule
      </Link>
    </p>
  );
}
