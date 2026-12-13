import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Inscription confirmée",
  robots: { index: false, follow: false },
};

export default function ConfirmedPage() {
  return (
    <div className="container-zen flex flex-col items-center py-20 text-center">
      <CheckCircle2 className="text-zen-green size-14" aria-hidden />
      <h1 className="mt-5 text-3xl sm:text-4xl">C'est confirmé, merci !</h1>
      <p className="text-zen-ink mt-3 max-w-xl text-lg">
        Ton email arrive dans quelques minutes. Pense à regarder dans les promotions ou les spams si
        tu ne le vois pas.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/#generateur">Génère ton menu</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/conseils">Lire les conseils</Link>
        </Button>
      </div>
    </div>
  );
}
