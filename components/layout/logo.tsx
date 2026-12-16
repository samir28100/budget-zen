import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Proportions du symbole (viewBox de public/brand/tenir-le-mois-symbole.svg). */
const SYMBOL_RATIO = 56 / 58;

/**
 * Le mot « Tenir le mois » est composé en Fraunces (la police des titres, déjà chargée),
 * avec un trait de surligneur tracé à la main sous « mois ». Pas d'image : il reste net
 * à toutes les tailles et se lit par les lecteurs d'écran via l'aria-label du lien.
 */
const sizes = {
  sm: { symbol: 34, text: "text-[21px]" },
  md: { symbol: 40, text: "text-[24px] lg:text-[26px]" },
  lg: { symbol: 64, text: "text-[38px]" },
} as const;

export type LogoVariant = "symbol" | "horizontal" | "vertical";
export type LogoSize = keyof typeof sizes;

type LogoProps = {
  variant?: LogoVariant;
  size?: LogoSize;
  /** Masque le texte sur les écrans très étroits (< 360 px) pour ne garder que le symbole. */
  compactOnSmallScreens?: boolean;
  href?: string;
  className?: string;
};

/** Trait jaune un peu de travers, comme un coup de feutre sous un mot. */
function HandUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-[0.1em] left-[0.02em] h-[0.24em] w-[98%]"
    >
      <path
        d="M2 7.4C28 3.6 60 2.4 98 4.6"
        fill="none"
        stroke="#F2B705"
        strokeWidth="5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ strokeWidth: "0.16em" }}
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "font-display text-zen-green-dark leading-none font-semibold tracking-[-0.02em] whitespace-nowrap",
        className,
      )}
      style={{ fontVariationSettings: '"SOFT" 60, "WONK" 1, "opsz" 72' }}
    >
      Tenir le{" "}
      <span className="relative inline-block">
        <HandUnderline />
        <span className="relative">mois</span>
      </span>
    </span>
  );
}

export function Logo({
  variant = "horizontal",
  size = "md",
  compactOnSmallScreens = false,
  href = "/",
  className,
}: LogoProps) {
  const s = sizes[size];
  const symbolHeight = variant === "vertical" ? Math.round(s.symbol * 1.2) : s.symbol;

  return (
    <Link
      href={href}
      aria-label="Tenir le mois, retour à l'accueil"
      className={cn(
        "group inline-flex shrink-0 items-center rounded-lg",
        variant === "vertical" ? "flex-col items-start gap-2.5" : "gap-2.5",
        className,
      )}
    >
      <Image
        src="/brand/tenir-le-mois-symbole.svg"
        alt=""
        width={Math.round(symbolHeight * SYMBOL_RATIO)}
        height={symbolHeight}
        unoptimized
        loading={variant === "vertical" ? "lazy" : "eager"}
        className="transition-transform duration-300 group-hover:-rotate-3"
      />
      {variant !== "symbol" && (
        <Wordmark
          className={cn(s.text, "pb-[0.12em]", compactOnSmallScreens && "max-[359px]:hidden")}
        />
      )}
    </Link>
  );
}
