import Image from "next/image";
import Link from "next/link";
import { Fredoka } from "next/font/google";
import { cn } from "@/lib/utils";

/** Fredoka 700 sert uniquement au texte du logo : le reste du site reste en Inter. */
const fredoka = Fredoka({ weight: "700", subsets: ["latin"], display: "swap" });

/** Proportions du symbole (viewBox recadré de public/brand/budget-zen-symbole.svg). */
const SYMBOL_RATIO = 328 / 408;

/**
 * Ombres 3D de la charte, exprimées en em pour suivre la taille du texte.
 * Elles valent exactement « 0 5px 0, 0 14px 18px » pour un texte de 110 px.
 */
const shadowBudget = "0 0.045em 0 #143F2D, 0 0.127em 0.164em rgba(31,92,67,.28)";
const shadowZen = "0 0.045em 0 #1A5A3F, 0 0.127em 0.164em rgba(31,92,67,.28)";

const sizes = {
  sm: { symbol: 40, text: "text-[22px]" },
  md: { symbol: 44, text: "text-[26px]" },
  lg: { symbol: 72, text: "text-[40px]" },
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

export function Logo({
  variant = "horizontal",
  size = "md",
  compactOnSmallScreens = false,
  href = "/",
  className,
}: LogoProps) {
  const s = sizes[size];
  const symbolHeight = variant === "vertical" ? Math.round(s.symbol * 1.3) : s.symbol;

  return (
    <Link
      href={href}
      aria-label="Budget Zen"
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg",
        variant === "vertical" ? "flex-col gap-2" : "gap-2.5",
        className,
      )}
    >
      <Image
        src="/brand/budget-zen-symbole.svg"
        alt=""
        width={Math.round(symbolHeight * SYMBOL_RATIO)}
        height={symbolHeight}
        unoptimized
        loading={variant === "vertical" ? "lazy" : "eager"}
      />
      {variant !== "symbol" && (
        <span
          aria-hidden="true"
          className={cn(
            fredoka.className,
            s.text,
            "pb-[0.15em] leading-none whitespace-nowrap",
            compactOnSmallScreens && "max-[359px]:hidden",
          )}
        >
          <span className="text-zen-green-dark" style={{ textShadow: shadowBudget }}>
            Budget
          </span>{" "}
          <span className="text-zen-green" style={{ textShadow: shadowZen }}>
            Zen
          </span>
        </span>
      )}
    </Link>
  );
}
