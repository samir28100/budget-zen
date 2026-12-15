import type { ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  children,
}: {
  kicker?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="bg-zen-mint relative">
      <div className="container-zen pt-10 pb-14 sm:pt-14 sm:pb-20">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="mt-2 max-w-3xl text-[2.1rem] leading-[1.08] sm:text-6xl">{title}</h1>
        {children && <div className="text-zen-ink mt-5 max-w-2xl text-lg">{children}</div>}
      </div>
      {/* Bord inférieur ondulé, dessiné à la main plutôt qu'une coupe droite. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="text-paper absolute inset-x-0 -bottom-px block h-6 w-full sm:h-10"
      >
        <path
          fill="currentColor"
          d="M0 28c120-14 240-20 360-12s220 22 360 18 250-26 380-28 220 12 340 20v14H0z"
        />
      </svg>
    </header>
  );
}
