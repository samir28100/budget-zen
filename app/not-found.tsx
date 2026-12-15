import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-zen flex flex-col items-center py-24 text-center">
      <p className="text-zen-green text-6xl font-extrabold">404</p>
      <h1 className="mt-4 text-3xl">Cette page n'existe pas (ou plus)</h1>
      <p className="text-zen-ink mt-3 max-w-md">
        Le lien est peut-être cassé, ou la page a déménagé. Tu peux repartir du générateur, ou aller
        lire un article.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Faire mon menu</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/conseils">Lire un article</Link>
        </Button>
      </div>
    </div>
  );
}
