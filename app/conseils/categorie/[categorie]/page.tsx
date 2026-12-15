import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/content/article-grid";
import { CategoryNav } from "@/components/content/category-nav";
import { PageHeader } from "@/components/layout/page-header";
import { CATEGORIES, getArticles, type Category } from "@/lib/content";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

/** Titre de page (onglet et Google) et titre affiché, avec les mots que les gens cherchent. */
const titles: Record<Category, { seo: string; h1: string }> = {
  budget: { seo: "Gérer son budget quand c'est serré : conseils simples", h1: "Conseils budget" },
  alimentation: {
    seo: "Manger pas cher : menus, courses et batch cooking",
    h1: "Manger pas cher",
  },
  epargne: { seo: "Épargner avec un petit salaire : conseils concrets", h1: "Conseils épargne" },
};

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
    title: titles[categorie].seo,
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
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Conseils", path: "/conseils" },
          { name: CATEGORIES[categorie], path: `/conseils/categorie/${categorie}` },
        ])}
      />
      <PageHeader kicker="les conseils" title={titles[categorie].h1}>
        {intros[categorie]}
      </PageHeader>
      <div className="container-zen py-10">
        <CategoryNav current={categorie} />
        <ArticleGrid articles={getArticles(categorie)} />
      </div>
    </>
  );
}
