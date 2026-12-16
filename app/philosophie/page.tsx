import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import matter from "gray-matter";
import { Mdx } from "@/components/content/mdx";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { articleJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { budgetEnVraiEnConstruction } from "@/lib/site";

const raw = fs.readFileSync(path.join(process.cwd(), "content/pages/philosophie.mdx"), "utf8");
const { data, content } = matter(raw);
const description = String(data.description);

export const metadata = pageMetadata({
  title: "Économiser, c'est dur. Et ça marche.",
  description,
  path: "/philosophie",
});

export default function PhilosophyPage() {
  return (
    <>
      <JsonLd
        data={articleJsonLd({
          title: "Notre philosophie",
          description,
          path: "/philosophie",
          date: "2026-12-14",
        })}
      />
      <PageHeader kicker="pourquoi ce site" title="Économiser, c'est dur. Et ça marche.">
        Tout le monde vend l'astuce qui change tout. Je n'en ai pas. J'ai une méthode un peu
        ennuyeuse, qui demande des efforts, et qui fonctionne.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Mdx source={content} />
        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-auto min-h-13 py-3 text-center whitespace-normal">
            <Link href="/#generateur">Faire mon menu de la semaine</Link>
          </Button>
          {!budgetEnVraiEnConstruction && (
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-auto min-h-13 py-3 text-center whitespace-normal"
            >
              <Link href="/mon-budget-en-vrai">Voir mon budget en vrai</Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
