import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/content/article-grid";
import { CategoryNav } from "@/components/content/category-nav";
import { PageHeader } from "@/components/layout/page-header";
import { CATEGORIES, getArticles, type Category } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const intros: Record<Category, string> = {
  budget:
    "Savoir où part l'argent, faire un budget qui tient plus de deux semaines, et arrêter de stresser le 25.",
  alimentation:
    "Manger correctement sans exploser le ticket de caisse : des menus, des listes, du batch cooking.",
  epargne: "Mettre de côté un peu chaque mois, même quand c'est serré. 20 €, c'est déjà un début.",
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
      <PageHeader kicker="les conseils" title={CATEGORIES[categorie]}>
        {intros[categorie]}
      </PageHeader>
      <div className="container-zen py-10">
        <CategoryNav current={categorie} />
        <ArticleGrid articles={getArticles(categorie)} />
      </div>
    </>
  );
}
