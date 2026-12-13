import { ArticleCard } from "./article-card";
import type { Article } from "@/lib/content";

export function ArticleGrid({ articles }: { articles: Article[] }) {
  if (articles.length === 0) {
    return <p className="text-zen-ink mt-8">Les premiers articles arrivent très bientôt.</p>;
  }
  return (
    <>
      <h2 className="sr-only">Les articles</h2>
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <li key={a.slug}>
          <ArticleCard article={a} />
        </li>
      ))}
    </ul>
    </>
  );
}
