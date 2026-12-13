import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-zen flex flex-col items-center py-24 text-center">
      <p className="text-zen-green text-6xl font-extrabold">404</p>
      <h1 className="mt-4 text-3xl">Cette page n'existe pas (ou plus)</h1>
      <p className="text-zen-ink mt-3 max-w-md">
        Pas de panique : tu peux générer ton menu de la semaine ou parcourir nos conseils.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Génère ton menu</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/conseils">Lire les conseils</Link>
        </Button>
      </div>
    </div>
  );
}
