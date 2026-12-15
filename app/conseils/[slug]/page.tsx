import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/content/article-layout";
import { CATEGORIES, getArticle, getArticles } from "@/lib/content";
import { articleJsonLd, breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/conseils/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return pageMetadata({
    title: a.title,
    description: a.description,
    path: `/conseils/${a.slug}`,
    type: "article",
    publishedTime: a.date,
    modifiedTime: a.updated,
    image: `/conseils/${a.slug}/opengraph-image`,
  });
}

export default async function ArticlePage({ params }: PageProps<"/conseils/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  return (
    <>
      <JsonLd data={articleJsonLd({ ...a, path: `/conseils/${a.slug}` })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Conseils", path: "/conseils" },
          { name: CATEGORIES[a.category], path: `/conseils/categorie/${a.category}` },
          { name: a.title, path: `/conseils/${a.slug}` },
        ])}
      />
      <ArticleLayout
        kicker={CATEGORIES[a.category]}
        title={a.title}
        description={a.description}
        date={a.date}
        updated={a.updated}
        readingMinutes={a.readingMinutes}
        body={a.body}
        back={{ href: "/conseils", label: "Tous les conseils" }}
      />
    </>
  );
}
