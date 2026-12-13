import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES, formatDate, type Article, type Episode } from "@/lib/content";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <EntryCard
      href={`/conseils/${article.slug}`}
      kicker={CATEGORIES[article.category]}
      title={article.title}
      description={article.description}
      meta={`${formatDate(article.date)} · ${article.readingMinutes} min de lecture`}
    />
  );
}

export function EpisodeCard({ episode }: { episode: Episode }) {
  return (
    <EntryCard
      href={`/mon-budget-en-vrai/${episode.slug}`}
      kicker={`Épisode ${episode.episode} · ${episode.month}`}
      title={episode.title}
      description={episode.description}
      meta={`${episode.readingMinutes} min de lecture`}
    />
  );
}

function EntryCard(props: {
  href: string;
  kicker: string;
  title: string;
  description: string;
  meta: string;
}) {
  return (
    <article className="group border-border shadow-soft hover:shadow-lift relative flex h-full flex-col rounded-2xl border bg-white p-5 transition-shadow">
      <Badge className="self-start">{props.kicker}</Badge>
      <h3 className="mt-3 text-lg leading-snug">
        <Link href={props.href} className="group-hover:underline after:absolute after:inset-0">
          {props.title}
        </Link>
      </h3>
      <p className="text-zen-ink mt-2 flex-1 text-sm">{props.description}</p>
      <p className="text-zen-gray mt-4 text-xs">{props.meta}</p>
    </article>
  );
}
