import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/content/article-layout";
import { EnConstruction } from "@/components/content/en-construction";
import { getEpisode, getEpisodes } from "@/lib/content";
import { articleJsonLd, breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { budgetEnVraiEnConstruction } from "@/lib/site";

export function generateStaticParams() {
  return getEpisodes().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/mon-budget-en-vrai/[slug]">) {
  const { slug } = await params;
  const e = getEpisode(slug);
  if (!e) return {};
  if (budgetEnVraiEnConstruction) {
    return {
      title: "Mon budget en vrai : en construction",
      robots: { index: false, follow: true },
    };
  }
  return pageMetadata({
    title: e.title,
    description: e.description,
    path: `/mon-budget-en-vrai/${e.slug}`,
    type: "article",
    publishedTime: e.date,
    modifiedTime: e.updated,
    image: `/mon-budget-en-vrai/${e.slug}/opengraph-image`,
  });
}

export default async function EpisodePage({ params }: PageProps<"/mon-budget-en-vrai/[slug]">) {
  const { slug } = await params;
  const e = getEpisode(slug);
  if (!e) notFound();
  if (budgetEnVraiEnConstruction) return <EnConstruction rubrique="Mon budget en vrai" />;
  return (
    <>
      <JsonLd data={articleJsonLd({ ...e, path: `/mon-budget-en-vrai/${e.slug}` })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Mon budget en vrai", path: "/mon-budget-en-vrai" },
          { name: e.title, path: `/mon-budget-en-vrai/${e.slug}` },
        ])}
      />
      <ArticleLayout
        kicker={`Épisode ${e.episode} · ${e.month}`}
        title={e.title}
        description={e.description}
        date={e.date}
        updated={e.updated}
        readingMinutes={e.readingMinutes}
        body={e.body}
        back={{ href: "/mon-budget-en-vrai", label: "Tous les épisodes" }}
      />
    </>
  );
}
