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
    <header className="bg-zen-mint">
      <div className="container-zen py-10 sm:py-14">
        {kicker && (
          <p className="text-zen-green-dark text-sm font-bold tracking-wide uppercase">{kicker}</p>
        )}
        <h1 className="mt-2 max-w-3xl text-3xl leading-tight sm:text-5xl">{title}</h1>
        {children && <div className="text-zen-ink mt-4 max-w-2xl text-lg">{children}</div>}
      </div>
    </header>
  );
}
