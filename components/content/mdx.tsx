import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { Lightbulb, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { MenuSemaine } from "./menu-semaine";

/** Encadré utilisable dans les articles : <Astuce>…</Astuce> ou <Attention>…</Attention> */
function Astuce({ children, title = "L'astuce" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="bg-zen-mint my-6 rounded-2xl p-5">
      <p className="text-zen-green-dark flex items-center gap-2 font-bold">
        <Lightbulb className="size-5" aria-hidden /> {title}
      </p>
      <div className="mt-2 [&>p]:my-1">{children}</div>
    </aside>
  );
}

function Attention({ children, title = "À savoir" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="border-zen-yellow bg-zen-cream my-6 rounded-2xl border-l-4 p-5">
      <p className="text-zen-ink flex items-center gap-2 font-bold">
        <TriangleAlert className="size-5" aria-hidden /> {title}
      </p>
      <div className="mt-2 [&>p]:my-1">{children}</div>
    </aside>
  );
}

/** Champ que le fondateur doit remplir : bien visible pour ne pas l'oublier. */
function ACompleter({ children }: { children?: ReactNode }) {
  return (
    <mark className="bg-zen-yellow/40 text-zen-ink rounded px-1 font-semibold">
      [À COMPLÉTER{children ? ` : ${children}` : ""}]
    </mark>
  );
}

function A({ href = "", className, ...props }: ComponentProps<"a">) {
  const cls = cn(
    "font-semibold text-zen-green-dark underline underline-offset-3 hover:text-zen-green",
    className,
  );
  if (href.startsWith("/")) return <Link href={href} className={cls} {...props} />;
  return <a href={href} className={cls} rel="noopener" {...props} />;
}

const components = {
  h2: (p: ComponentProps<"h2">) => <h2 className="mt-12 mb-4 text-2xl sm:text-3xl" {...p} />,
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-8 mb-3 text-xl" {...p} />,
  p: (p: ComponentProps<"p">) => <p className="my-4" {...p} />,
  ul: (p: ComponentProps<"ul">) => (
    <ul className="marker:text-zen-green my-4 list-disc space-y-2 pl-6" {...p} />
  ),
  ol: (p: ComponentProps<"ol">) => (
    <ol
      className="marker:text-zen-green my-4 list-decimal space-y-2 pl-6 marker:font-bold"
      {...p}
    />
  ),
  li: (p: ComponentProps<"li">) => <li className="pl-1" {...p} />,
  a: A,
  strong: (p: ComponentProps<"strong">) => <strong className="text-zen-ink font-bold" {...p} />,
  blockquote: (p: ComponentProps<"blockquote">) => (
    <blockquote
      className="border-zen-green text-zen-green-dark my-6 border-l-4 pl-4 italic"
      {...p}
    />
  ),
  hr: () => <hr className="border-border my-10" />,
  table: (p: ComponentProps<"table">) => (
    <div className="border-border my-6 overflow-x-auto rounded-xl border">
      <table className="w-full border-collapse text-left text-[0.95rem]" {...p} />
    </div>
  ),
  thead: (p: ComponentProps<"thead">) => (
    <thead className="bg-zen-mint text-zen-green-dark" {...p} />
  ),
  th: (p: ComponentProps<"th">) => <th className="px-3 py-2 font-bold" {...p} />,
  td: (p: ComponentProps<"td">) => (
    <td className="border-border border-t px-3 py-2 align-top" {...p} />
  ),
  Astuce,
  Attention,
  ACompleter,
  MenuSemaine,
};

export function Mdx({ source }: { source: string }) {
  return (
    <div className="text-zen-ink text-[1.0625rem] leading-relaxed">
      <MDXRemote
        source={source}
        components={components}
        options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
      />
    </div>
  );
}
