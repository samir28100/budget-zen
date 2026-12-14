import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import matter from "gray-matter";
import { Mdx } from "@/components/content/mdx";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { articleJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

const raw = fs.readFileSync(path.join(process.cwd(), "content/pages/philosophie.mdx"), "utf8");
const { data, content } = matter(raw);
const description = String(data.description);

export const metadata = pageMetadata({
  title: "Notre philosophie : économiser, c'est dur, et ça marche",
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
      <PageHeader kicker="Notre philosophie" title="Économiser, c'est dur. Et ça marche.">
        Ce n'est pas une question de salaire. C'est une question de méthode, de discipline et de qui
        tient la barre.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Mdx source={content} />
        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-auto min-h-13 py-3 text-center whitespace-normal">
            <Link href="/#generateur">Commence par ton menu de la semaine</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-auto min-h-13 py-3 text-center whitespace-normal"
          >
            <Link href="/mon-budget-en-vrai">Voir mon budget en vrai</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
