import { MenuGenerator } from "@/components/generator/menu-generator";
import { PriceDisclaimer } from "@/components/marketing/price-disclaimer";

export default function HomePage() {
  return (
    <section id="generateur" className="bg-zen-mint scroll-mt-16">
      <div className="container-zen grid gap-8 py-8 sm:py-12 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:py-16">
        <div className="lg:pt-6">
          <p className="text-zen-green text-sm font-bold tracking-wide uppercase">
            Générateur de menus
          </p>
          <h1 className="mt-2 text-3xl leading-tight sm:text-5xl">
            Ton menu de la semaine, à ton budget réel.
          </h1>
          <p className="text-zen-ink mt-4 text-lg">
            Indique ton budget courses : tu obtiens 7 jours de repas, la liste de courses par rayon
            et le coût de chaque portion. Des paquets entiers, comme en vrai.
          </p>
          <PriceDisclaimer className="mt-6 hidden lg:flex" />
        </div>
        <div className="lg:col-span-2 lg:col-start-1 lg:row-start-2 xl:col-span-1 xl:col-start-2 xl:row-start-1">
          <MenuGenerator />
        </div>
      </div>
    </section>
  );
}
