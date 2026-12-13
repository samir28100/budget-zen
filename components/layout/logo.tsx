import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "text-zen-green-dark text-xl font-extrabold tracking-tight sm:text-2xl",
        className,
      )}
      aria-label="Budget Zen, retour à l'accueil"
    >
      Budget Zen
    </Link>
  );
}
