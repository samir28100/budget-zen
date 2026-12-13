import { ArticleGrid } from "@/components/content/article-grid";
import { CategoryNav } from "@/components/content/category-nav";
import { PageHeader } from "@/components/layout/page-header";
import { getArticles } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Conseils budget, courses et épargne",
  description:
    "Des conseils simples et concrets pour payer tes courses moins cher, tenir ton budget et mettre de côté sans te priver.",
  path: "/conseils",
});

export default function ConseilsPage() {
  const articles = getArticles();
  return (
    <>
      <PageHeader kicker="Conseils" title="Des conseils concrets pour finir le mois sereinement">
        Budget, courses, épargne : des méthodes testées, sans jargon et sans culpabiliser.
      </PageHeader>
      <div className="container-zen py-10">
        <CategoryNav />
        <ArticleGrid articles={articles} />
      </div>
    </>
  );
}
