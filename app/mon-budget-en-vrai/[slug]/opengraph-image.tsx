import { getEpisode, getEpisodes } from "@/lib/content";
import { ogContentType, ogSize, renderOg } from "@/lib/og";
import { budgetEnVraiEnConstruction } from "@/lib/site";

export const alt = "Mon budget en vrai, par Tenir le mois";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return getEpisodes().map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = budgetEnVraiEnConstruction ? undefined : getEpisode(slug);
  return renderOg({
    kicker: "Mon budget en vrai",
    title: e?.title ?? "Mon budget en vrai",
    footer: e?.month ?? (budgetEnVraiEnConstruction ? "En construction" : undefined),
  });
}
