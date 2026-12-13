import Link from "next/link";
import { Button } from "@/components/ui/button";

// Page d'accueil provisoire : le générateur arrive à l'étape 2.
export default function HomePage() {
  return (
    <section className="bg-zen-mint">
      <div className="container-zen py-16 sm:py-24">
        <h1 className="max-w-2xl text-4xl sm:text-5xl">
          Ton menu de la semaine, à ton budget réel.
        </h1>
        <p className="text-zen-ink mt-4 max-w-xl text-lg">
          Indique ton budget courses, et obtiens 7 jours de repas, ta liste de courses et le coût
          par portion.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/design-system">Voir le design system</Link>
        </Button>
      </div>
    </section>
  );
}
