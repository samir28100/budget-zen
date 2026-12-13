import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { formatDate } from "@/lib/content";
import { Mdx } from "./mdx";

export function readLegalPage(name: "mentions-legales" | "confidentialite") {
  const raw = fs.readFileSync(path.join(process.cwd(), "content/pages", `${name}.mdx`), "utf8");
  const { data, content } = matter(raw);
  return {
    title: String(data.title),
    description: String(data.description),
    updated:
      data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : String(data.updated),
    body: content,
  };
}

export function LegalPage({ name }: { name: "mentions-legales" | "confidentialite" }) {
  const page = readLegalPage(name);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">{page.title}</h1>
      <p className="text-zen-ink mt-2 text-sm">Dernière mise à jour : {formatDate(page.updated)}</p>
      <div className="mt-6">
        <Mdx source={page.body} />
      </div>
    </div>
  );
}
