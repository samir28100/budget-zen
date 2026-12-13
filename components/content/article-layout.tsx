import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/content";
import { ArticleCtas } from "./article-ctas";
import { Mdx } from "./mdx";

interface Props {
  kicker: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  readingMinutes: number;
  body: string;
  back: { href: string; label: string };
  children?: ReactNode;
}

export function ArticleLayout(p: Props) {
  return (
    <article>
      <header className="bg-zen-mint">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href={p.back.href}
            className="text-zen-green-dark inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            <ChevronLeft className="size-4" aria-hidden /> {p.back.label}
          </Link>
          <Badge className="mt-5 block w-fit bg-white">{p.kicker}</Badge>
          <h1 className="mt-3 text-3xl leading-tight sm:text-[2.6rem]">{p.title}</h1>
          <p className="text-zen-ink mt-4 text-lg">{p.description}</p>
          <p className="text-zen-ink mt-4 text-sm">
            Publié le <time dateTime={p.date}>{formatDate(p.date)}</time>
            {p.updated && (
              <>
                {" "}
                · mis à jour le <time dateTime={p.updated}>{formatDate(p.updated)}</time>
              </>
            )}{" "}
            · {p.readingMinutes} min de lecture
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Mdx source={p.body} />
        {p.children}
        <ArticleCtas />
      </div>
    </article>
  );
}
