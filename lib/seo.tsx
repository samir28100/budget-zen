import type { Metadata } from "next";
import { site } from "@/lib/site";

/** Métadonnées d'une page : titre, description, URL canonique et Open Graph. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Image de partage. Par défaut, celle du site (app/opengraph-image.tsx). */
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type,
      siteName: site.name,
      locale: site.locale,
      images: [{ url: image, width: 1200, height: 630 }],
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Insère un bloc JSON-LD (schema.org) en échappant les < pour éviter toute injection. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function articleJsonLd(a: {
  title: string;
  description: string;
  path: string;
  date: string;
  updated?: string;
}) {
  const url = new URL(a.path, site.url).toString();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    inLanguage: "fr-FR",
    mainEntityOfPage: url,
    url,
    image: new URL(`${a.path}/opengraph-image`, site.url).toString(),
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };
}
