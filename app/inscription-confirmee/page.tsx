import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Download, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { decodeInput } from "@/lib/generator";

export const metadata = {
  title: "Inscription confirmée",
  robots: { index: false, follow: false },
};

/** Lien direct vers ce que la personne a demandé, sans attendre un deuxième email. */
async function Delivery({ searchParams }: PageProps<"/inscription-confirmee">) {
  const { source, menu } = await searchParams;
  const menuCode = typeof menu === "string" && decodeInput(menu) ? menu : undefined;

  if (source === "menu" && menuCode) {
    return (
      <>
        <p className="text-zen-ink mt-3 max-w-xl text-lg">
          Ton menu et ta liste de courses sont prêts. Garde ce lien sous la main au magasin.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href={`/menu/${menuCode}`}>
              <ShoppingBasket aria-hidden /> Ouvrir mon menu et ma liste
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a href={`/menu/${menuCode}/pdf`} download>
              <Download aria-hidden /> Télécharger en PDF
            </a>
          </Button>
        </div>
      </>
    );
  }

  if (source === "checklist") {
    return (
      <>
        <p className="text-zen-ink mt-3 max-w-xl text-lg">
          Ta checklist des abonnements est prête, à télécharger en PDF.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/checklist-abonnements">
              <Download aria-hidden /> Ouvrir ma checklist
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/#generateur">Génère ton menu</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Button asChild>
        <Link href="/#generateur">Génère ton menu</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/conseils">Lire les conseils</Link>
      </Button>
    </div>
  );
}

export default function ConfirmedPage(props: PageProps<"/inscription-confirmee">) {
  return (
    <div className="container-zen flex flex-col items-center py-20 text-center">
      <CheckCircle2 className="text-zen-green size-14" aria-hidden />
      <h1 className="mt-5 text-3xl sm:text-4xl">C'est confirmé, merci !</h1>
      <Suspense>
        <Delivery {...props} />
      </Suspense>
    </div>
  );
}
