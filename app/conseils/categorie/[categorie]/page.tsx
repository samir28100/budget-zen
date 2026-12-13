import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/content/article-grid";
import { CategoryNav } from "@/components/content/category-nav";
import { PageHeader } from "@/components/layout/page-header";
import { CATEGORIES, getArticles, type Category } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const intros: Record<Category, string> = {
  budget:
    "Faire un budget qui tient, comprendre où part l'argent et retrouver de l'air en fin de mois.",
  alimentation:
    "Bien manger sans exploser le budget courses : menus, listes, batch cooking et réflexes malins.",
  epargne: "Mettre de côté petit à petit, même avec un budget serré, sans te priver de tout.",
};

export function generateStaticParams() {
  return Object.keys(CATEGORIES).map((categorie) => ({ categorie }));
}

function isCategory(c: string): c is Category {
  return c in CATEGORIES;
}

export async function generateMetadata({ params }: PageProps<"/conseils/categorie/[categorie]">) {
  const { categorie } = await params;
  if (!isCategory(categorie)) return {};
  return pageMetadata({
    title: `Conseils ${CATEGORIES[categorie].toLowerCase()}`,
    description: intros[categorie],
    path: `/conseils/categorie/${categorie}`,
  });
}

export default async function CategoryPage({
  params,
}: PageProps<"/conseils/categorie/[categorie]">) {
  const { categorie } = await params;
  if (!isCategory(categorie)) notFound();
  return (
    <>
      <PageHeader kicker="Conseils" title={CATEGORIES[categorie]}>
        {intros[categorie]}
      </PageHeader>
      <div className="container-zen py-10">
        <CategoryNav current={categorie} />
        <ArticleGrid articles={getArticles(categorie)} />
      </div>
    </>
  );
}
