import { ArticleGrid } from "@/components/content/article-grid";
import { CategoryNav } from "@/components/content/category-nav";
import { PageHeader } from "@/components/layout/page-header";
import { getArticles } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Conseils budget, courses et épargne",
  description:
    "Payer ses courses moins cher, tenir un budget, mettre un peu de côté : des articles avec de vrais chiffres, et sans leçon de morale.",
  path: "/conseils",
});

export default function ConseilsPage() {
  const articles = getArticles();
  return (
    <>
      <PageHeader kicker="les conseils" title="Ce qui fait vraiment baisser le ticket de caisse">
        Courses, budget, épargne. Des articles avec des chiffres, des exemples, et personne pour te
        faire la morale sur ton café.
      </PageHeader>
      <div className="container-zen py-10">
        <CategoryNav />
        <ArticleGrid articles={articles} />
      </div>
    </>
  );
}
