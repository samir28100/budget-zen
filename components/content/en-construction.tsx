import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Pancarte « en construction » affichée quand une rubrique est fermée temporairement. */
export function EnConstruction({ rubrique }: { rubrique: string }) {
  return (
    <div className="container-zen flex flex-col items-center py-16 text-center sm:py-24">
      <div className="flex flex-col items-center" aria-hidden>
        {/* Panneau de chantier, dessiné en SVG pour rester léger. */}
        <svg viewBox="0 0 200 170" className="h-40 w-auto sm:h-48">
          <rect x="34" y="96" width="8" height="70" rx="2" fill="#6b7280" />
          <rect x="158" y="96" width="8" height="70" rx="2" fill="#6b7280" />
          <path d="M100 6 L188 120 H12 Z" fill="#f2b705" stroke="#1f2937" strokeWidth="6" strokeLinejoin="round" />
          {/* Ouvrier à la pelle */}
          <circle cx="104" cy="52" r="7" fill="#1f2937" />
          <path d="M102 61 L94 84 L82 104 M94 84 L106 104 M100 66 L116 78" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M116 78 L128 102" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 104 Q70 90 80 104 Z" fill="#1f2937" />
          <rect x="20" y="128" width="160" height="18" rx="3" fill="#fff" stroke="#1f2937" strokeWidth="4" />
          <path d="M40 130 l-12 14 M70 130 l-12 14 M100 130 l-12 14 M130 130 l-12 14 M160 130 l-12 14" stroke="#e5484d" strokeWidth="8" />
        </svg>
      </div>
      <p className="kicker mt-6">en construction</p>
      <h1 className="mt-3 max-w-2xl text-3xl sm:text-5xl">{rubrique} revient bientôt</h1>
      <p className="text-zen-ink mt-4 max-w-md text-lg">
        Je retravaille cette partie du site. Elle est fermée le temps du chantier, et elle
        revient dès qu'elle est prête.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Faire mon menu</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/conseils">Lire un conseil</Link>
        </Button>
      </div>
    </div>
  );
}
