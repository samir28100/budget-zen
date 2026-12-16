import { CATEGORIES, getArticle, getArticles } from "@/lib/content";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Article Tenir le mois";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  return renderOg({
    kicker: a ? `Conseils · ${CATEGORIES[a.category]}` : "Conseils",
    title: a?.title ?? "Tenir le mois",
  });
}
